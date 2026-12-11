
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError
from django.shortcuts import get_object_or_404
from django.core.validators import validate_email
from django.core.exceptions import ValidationError as DjangoValidationError

from events.models import Event
from .models import RegistrationForm, FormField, ParticipantRegistration
from .serializers import (
    RegistrationFormSerializer,
    FormFieldSerializer,
    ParticipantRegistrationSerializer
)

from django.utils import timezone
from django.db import transaction
from events.models import Ticket

from rest_framework import filters

import csv
from django.http import HttpResponse

from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from events.serializers import TicketSerializer

class RegistrationFormCreateView(generics.CreateAPIView):
    serializer_class = RegistrationFormSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        event_id = self.request.data.get('event')

        event = Event.objects.filter(
            id=event_id,
            organization=self.request.user.organization
        ).first()

        if not event:
            raise ValidationError(
                {"event": "Event not found or access denied."}
            )

        if RegistrationForm.objects.filter(event=event).exists():
            raise ValidationError(
                {"event": "Registration form already exists."}
            )

        serializer.save(event=event)


class RegistrationFormDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = RegistrationFormSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return RegistrationForm.objects.filter(
            event__organization=self.request.user.organization
        )


class FormFieldListCreateView(generics.ListCreateAPIView):
    serializer_class = FormFieldSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return FormField.objects.filter(
            registration_form__id=self.kwargs['form_id'],
            registration_form__event__organization=self.request.user.organization
        )

    def perform_create(self, serializer):
        registration_form = get_object_or_404(
            RegistrationForm,
            id=self.kwargs['form_id'],
            event__organization=self.request.user.organization
        )

        serializer.save(registration_form=registration_form)


class FormFieldDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = FormFieldSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return FormField.objects.filter(
            registration_form__event__organization=self.request.user.organization
        )


class PublicParticipantRegistrationView(generics.CreateAPIView):
    serializer_class = ParticipantRegistrationSerializer
    permission_classes = []

    def perform_create(self, serializer):
        form_id = self.kwargs['form_id']

        registration_form = get_object_or_404(
            RegistrationForm,
            id=form_id
        )

        if not registration_form.fields.exists():
            raise ValidationError(
                {"form": "This registration form has no fields."}
            )

        # Get ticket
        ticket_id = self.request.data.get('ticket')

        if not ticket_id:
            raise ValidationError(
                {"ticket": "Please select a ticket."}
            )

        responses = self.request.data.get('responses', {})

        if not isinstance(responses, dict):
            raise ValidationError(
                {"responses": "Responses must be a JSON object."}
            )

        fields = registration_form.fields.all()
        allowed_labels = {field.label for field in fields}

        # Validate dynamic form fields
        for field in fields:
            value = responses.get(field.label)

            if field.required and (
                value is None or value == '' or value == []
            ):
                raise ValidationError(
                    {"responses": f"{field.label} is required."}
                )

            if value is None or value == '':
                continue

            if field.field_type == 'email':
                try:
                    validate_email(value)
                except (DjangoValidationError, TypeError):
                    raise ValidationError(
                        {"responses": f"Enter a valid email for {field.label}."}
                    )

            elif field.field_type == 'number':
                try:
                    float(value)
                except (ValueError, TypeError):
                    raise ValidationError(
                        {"responses": f"Enter a valid number for {field.label}."}
                    )

            elif field.field_type in ['dropdown', 'radio']:
                if value not in (field.options or []):
                    raise ValidationError(
                        {"responses": f"Select a valid option for {field.label}."}
                    )

            elif field.field_type == 'checkbox':
                if not isinstance(value, list):
                    raise ValidationError(
                        {"responses": f"Select valid options for {field.label}."}
                    )

                invalid_options = [
                    option for option in value
                    if option not in (field.options or [])
                ]

                if invalid_options:
                    raise ValidationError(
                        {"responses": f"Select valid options for {field.label}."}
                    )

        for label in responses:
            if label not in allowed_labels:
                raise ValidationError(
                    {"responses": f"Unknown field: {label}"}
                )

        # Check ticket availability and save registration atomically
        with transaction.atomic():
            ticket = Ticket.objects.select_for_update().filter(
                id=ticket_id,
                event=registration_form.event
            ).first()

            if not ticket:
                raise ValidationError(
                    {"ticket": "Invalid ticket for this event."}
                )

            now = timezone.now()

            if now < ticket.registration_start:
                raise ValidationError(
                    {"ticket": "Registration has not started yet."}
                )

            if now > ticket.registration_end:
                raise ValidationError(
                    {"ticket": "Ticket registration is closed."}
                )

            if ticket.registrations.count() >= ticket.capacity:
                raise ValidationError(
                    {"ticket": "This ticket is sold out."}
                )

            serializer.save(
                registration_form=registration_form,
                ticket=ticket,
                responses=responses
            )


class ParticipantListView(generics.ListAPIView):
    serializer_class = ParticipantRegistrationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ['participant_name', 'participant_email']

    def get_queryset(self):
        return ParticipantRegistration.objects.filter(
            registration_form__event__organization=self.request.user.organization
        ).order_by('-registered_at')


class EventParticipantListView(generics.ListAPIView):
    serializer_class = ParticipantRegistrationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ParticipantRegistration.objects.filter(
            registration_form__event__id=self.kwargs['event_id'],
            registration_form__event__organization=self.request.user.organization
        ).order_by('-registered_at')



class ParticipantExportCSVView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id, *args, **kwargs):

        participants = ParticipantRegistration.objects.filter(
            registration_form__event__id=event_id,
            registration_form__event__organization=request.user.organization
        ).select_related(
            'registration_form__event', 'ticket'
        ).order_by('-registered_at')

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = (
            'attachment; filename="event_participants.csv"'
        )

        writer = csv.writer(response)

        writer.writerow([
            'Registration ID',
            'Participant Name',
            'Email',
            'Event',
            'Ticket',
            'Registered At'
        ])

        for participant in participants:
            writer.writerow([
                participant.registration_id,
                participant.participant_name,
                participant.participant_email,
                participant.registration_form.event.title,
                participant.ticket.name if participant.ticket else '',
                participant.registered_at
            ])

        return response

    

class PublicRegistrationDetailsView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]

    def get(self, request, event_id):
        event = get_object_or_404(Event, id=event_id)

        registration_form = get_object_or_404(
            RegistrationForm.objects.prefetch_related('fields'),
            event=event
        )

        tickets = Ticket.objects.filter(event=event)

        return Response({
            "event": {
                "id": event.id,
                "title": event.title,
                "description": event.description
            },
            "form": RegistrationFormSerializer(registration_form).data,
            "tickets": TicketSerializer(tickets, many=True).data
        })
