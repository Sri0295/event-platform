from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import RegistrationForm, FormField, ParticipantRegistration

admin.site.register(RegistrationForm)
admin.site.register(FormField)
admin.site.register(ParticipantRegistration)