
from django.db import models
from organizations.models import Organization


class Event(models.Model):

    EVENT_TYPE_CHOICES = [
        ('online', 'Online'),
        ('offline', 'Offline'),
    ]

    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name='events'
    )

    title = models.CharField(max_length=255)
    description = models.TextField()
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()

    location = models.CharField(max_length=255, blank=True)
    event_type = models.CharField(
        max_length=10,
        choices=EVENT_TYPE_CHOICES,
        default='offline'
    )

    organizer_name = models.CharField(max_length=255)
    contact_email = models.EmailField()

    banner = models.ImageField(
        upload_to='event_banners/',
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    is_published = models.BooleanField(default=False)

    def __str__(self):
        return self.title



class EventLandingPage(models.Model):

    event = models.OneToOneField(
        Event,
        on_delete=models.CASCADE,
        related_name='landing_page'
    )

    heading = models.CharField(max_length=255)
    subheading = models.TextField(blank=True)

    about = models.TextField(blank=True)
    schedule = models.TextField(blank=True)
    speakers = models.TextField(blank=True)
    sponsors = models.TextField(blank=True)
    venue_details = models.TextField(blank=True)
    faqs = models.TextField(blank=True)
    contact_details = models.TextField(blank=True)

    background_color = models.CharField(
        max_length=20,
        default='#ffffff'
    )

    text_color = models.CharField(
        max_length=20,
        default='#000000'
    )

    font_family = models.CharField(
        max_length=100,
        default='Arial'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.event.title} - Landing Page"



class Ticket(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='tickets'
    )
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    capacity = models.PositiveIntegerField()
    registration_start = models.DateTimeField()
    registration_end = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.event.title}"

    @property
    def registered_count(self):
        return self.registrations.count()