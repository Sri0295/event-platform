from django.urls import path

from .views import (
    OrganizationSignupView,
    OrganizationLoginView,
    OrganizationLogoutView
)

urlpatterns = [
    path('signup/', OrganizationSignupView.as_view(), name='organization-signup'),
    path('login/', OrganizationLoginView.as_view(), name='organization-login'),
    path('logout/', OrganizationLogoutView.as_view(), name='organization-logout'),
]