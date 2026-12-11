
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from .models import Event, EventLandingPage, Ticket
from .serializers import (
    EventSerializer,
    EventLandingPageSerializer,
    TicketSerializer,
    PublicEventSerializer,
)

from registrations.models import RegistrationForm, FormField

from django.utils import timezone
from datetime import timedelta

from django.shortcuts import get_object_or_404

# --------------------------------------------------
# EVENT LIST AND CREATE
# --------------------------------------------------


class EventListCreateView(generics.ListCreateAPIView):
    serializer_class = EventSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Event.objects.filter(
            organization=self.request.user.organization
        )

    @transaction.atomic
    def perform_create(self, serializer):

        # 1. Create event
        event = serializer.save(
            organization=self.request.user.organization
        )

        print("EVENT CREATED:", event.id)

        # 2. Automatically create registration form
        registration_form = RegistrationForm.objects.create(
            event=event,
            title=f"{event.title} Registration Form",
            description="Please complete this form to register for the event."
        )

        # 3. Automatically create default form fields
        default_fields = [
            {
                "label": "Participant Full Name",
                "field_type": "short_text",
                "required": True
            },
            {
                "label": "Email Address",
                "field_type": "email",
                "required": True
            },
            {
                "label": "Phone Number",
                "field_type": "phone",
                "required": True
            }
        ]

        for field in default_fields:
            FormField.objects.create(
                registration_form=registration_form,
                **field
            )

        print("REGISTRATION FORM CREATED:", registration_form.id)

        # 4. Automatically create default ticket
        start_time = timezone.now()

        ticket = Ticket.objects.create(
            event=event,
            name="General Admission",
            description="Standard entry ticket for the event.",
            price=0,
            capacity=50,
            registration_start=start_time,
            registration_end=start_time + timedelta(days=30)
        )

        print("DEFAULT TICKET CREATED:", ticket.id)



# --------------------------------------------------
# EVENT DETAILS, UPDATE AND DELETE
# --------------------------------------------------

class EventDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EventSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Event.objects.filter(
            organization=self.request.user.organization
        )


# --------------------------------------------------
# EVENT LANDING PAGE CREATE
# --------------------------------------------------

class EventLandingPageCreateView(generics.CreateAPIView):
    serializer_class = EventLandingPageSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        event_id = self.request.data.get("event")

        event = Event.objects.filter(
            id=event_id,
            organization=self.request.user.organization
        ).first()

        if not event:
            raise ValidationError(
                {"event": "Event not found or access denied."}
            )

        if EventLandingPage.objects.filter(event=event).exists():
            raise ValidationError(
                {"event": "Landing page already exists for this event."}
            )

        serializer.save(event=event)


# --------------------------------------------------
# EVENT LANDING PAGE DETAILS AND UPDATE
# --------------------------------------------------

class EventLandingPageDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = EventLandingPageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return EventLandingPage.objects.filter(
            event__organization=self.request.user.organization
        )


# --------------------------------------------------
# TICKET LIST AND CREATE
# --------------------------------------------------

class TicketListCreateView(generics.ListCreateAPIView):
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Ticket.objects.filter(
            event__organization=self.request.user.organization
        )

    def perform_create(self, serializer):
        event_id = self.request.data.get("event")

        event = Event.objects.filter(
            id=event_id,
            organization=self.request.user.organization
        ).first()

        if not event:
            raise ValidationError(
                {"event": "Event not found or access denied."}
            )

        serializer.save(event=event)


# --------------------------------------------------
# TICKET DETAILS, UPDATE AND DELETE
# --------------------------------------------------

class TicketDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Ticket.objects.filter(
            event__organization=self.request.user.organization
        )


# --------------------------------------------------
# PUBLIC EVENT DETAILS
# --------------------------------------------------

class PublicEventDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        event = get_object_or_404(Event, pk=pk)

        serializer = PublicEventSerializer(event)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


class EventLandingPageByEventView(generics.RetrieveUpdateAPIView):
    serializer_class = EventLandingPageSerializer
    permission_classes = [AllowAny]

    def get_object(self):
        event = get_object_or_404(
            Event,
            pk=self.kwargs['event_id']
        )

        return get_object_or_404(
            EventLandingPage,
            event=event
        )
