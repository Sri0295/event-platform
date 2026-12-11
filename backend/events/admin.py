from django.contrib import admin
from .models import Event
from .models import Event, EventLandingPage
from .models import Event, EventLandingPage, Ticket

admin.site.register(Event)
admin.site.register(EventLandingPage)
admin.site.register(Ticket)