
from rest_framework import serializers
from .models import Event
from .models import Event, EventLandingPage
from .models import Event, EventLandingPage, Ticket


class EventSerializer(serializers.ModelSerializer):

    class Meta:
        model = Event
        fields = [
            'id',
            'title',
            'description',
            'start_date',
            'end_date',
            'location',
            'event_type',
            'organizer_name',
            'contact_email',
            'banner',
            'created_at',
            'updated_at',
            'is_published',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class EventLandingPageSerializer(serializers.ModelSerializer):

    class Meta:
        model = EventLandingPage
        fields = [
            'id',
            'event',
            'heading',
            'subheading',
            'about',
            'schedule',
            'speakers',
            'sponsors',
            'venue_details',
            'faqs',
            'contact_details',
            'background_color',
            'text_color',
            'font_family',
            'created_at',
            'updated_at',
        ]

        read_only_fields = ['id', 'created_at', 'updated_at']
        
        

class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = [
            'id',
            'event',
            'name',
            'description',
            'price',
            'capacity',
            'registration_start',
            'registration_end',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']

class PublicEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = [
            "id",
            "title",
            "description",
            "event_type",
            "location",
            "start_date",
            "end_date",
            "organizer_name",
            "contact_email",
        ]