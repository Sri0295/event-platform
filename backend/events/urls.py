from django.urls import path
from .views import (
    EventListCreateView,
    EventDetailView,
    EventLandingPageCreateView,
    EventLandingPageDetailView,
    PublicEventDetailView,
    EventLandingPageByEventView,
)

from .views import TicketListCreateView, TicketDetailView

urlpatterns = [
    path('', EventListCreateView.as_view(), name='event-list-create'),
    path('<int:pk>/', EventDetailView.as_view(), name='event-detail'),

    path(
        'landing-pages/',
        EventLandingPageCreateView.as_view(),
        name='landing-page-create'
    ),
    path(
        'landing-pages/<int:pk>/',
        EventLandingPageDetailView.as_view(),
        name='landing-page-detail'
    ),
    
    path('tickets/', TicketListCreateView.as_view(), name='ticket-list-create'),
    path('tickets/<int:pk>/', TicketDetailView.as_view(), name='ticket-detail'),
    path("public/events/<int:pk>/",PublicEventDetailView.as_view(),name="public-event-detail"),
    path('landing-pages/event/<int:event_id>/',EventLandingPageByEventView.as_view(),name='landing-page-by-event'),
]