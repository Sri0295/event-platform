
from django.db import models
from events.models import Event
import uuid


class RegistrationForm(models.Model):

    event = models.OneToOneField(
        Event,
        on_delete=models.CASCADE,
        related_name='registration_form'
    )

    title = models.CharField(max_length=255, default="Event Registration Form")
    description = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.event.title}"


class FormField(models.Model):

    FIELD_TYPE_CHOICES = [
        ('short_text', 'Short Text'),
        ('long_text', 'Long Text'),
        ('email', 'Email'),
        ('phone', 'Phone'),
        ('number', 'Number'),
        ('dropdown', 'Dropdown'),
        ('radio', 'Radio'),
        ('checkbox', 'Checkbox'),
        ('date', 'Date'),
    ]

    registration_form = models.ForeignKey(
        RegistrationForm,
        on_delete=models.CASCADE,
        related_name='fields'
    )

    label = models.CharField(max_length=255)
    field_type = models.CharField(
        max_length=20,
        choices=FIELD_TYPE_CHOICES
    )

    required = models.BooleanField(default=False)

    options = models.JSONField(
        blank=True,
        null=True,
        help_text="Options for dropdown, radio or checkbox fields"
    )

    order = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.label

class ParticipantRegistration(models.Model):
    registration_form = models.ForeignKey(
        RegistrationForm,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    registration_id = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False
    )
    participant_name = models.CharField(max_length=255)
    participant_email = models.EmailField()
    responses = models.JSONField(default=dict, blank=True)
    registered_at = models.DateTimeField(auto_now_add=True)
    
    ticket = models.ForeignKey(
    'events.Ticket',
    on_delete=models.PROTECT,
    related_name='registrations',
    null=True,
    blank=True
)

    def __str__(self):
        return f"{self.participant_name} - {self.registration_id}"
    
    
