
from django.urls import path
from .views import (
    RegistrationFormCreateView,
    RegistrationFormDetailView,
    FormFieldListCreateView,
    FormFieldDetailView,
    PublicParticipantRegistrationView,
    ParticipantListView,
    ParticipantExportCSVView,
    PublicRegistrationDetailsView,
    EventParticipantListView,
)

from .views import PublicParticipantRegistrationView
from .views import PublicRegistrationDetailsView

urlpatterns = [
    path('forms/', RegistrationFormCreateView.as_view(), name='registration-form-create'),
    path('forms/<int:pk>/', RegistrationFormDetailView.as_view(), name='registration-form-detail'),
    path('forms/<int:form_id>/fields/', FormFieldListCreateView.as_view(), name='form-field-list-create'),
    path('fields/<int:pk>/', FormFieldDetailView.as_view(), name='form-field-detail'),
    path('public/forms/<int:form_id>/register/',PublicParticipantRegistrationView.as_view(),name='public-participant-registration'),
    path('participants/',ParticipantListView.as_view(),name='participant-list'),
    path('events/<int:event_id>/participants/export/',ParticipantExportCSVView.as_view(),name='participant-export'),
    path('public/events/<int:event_id>/registration/',PublicRegistrationDetailsView.as_view(),name='public-registration-details'),
    path('events/<int:event_id>/participants/',EventParticipantListView.as_view(),name='event-participant-list'),
    
]
