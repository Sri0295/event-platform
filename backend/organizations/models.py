from django.db import models
from django.contrib.auth.models import User


class Organization(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="organization"
    )

    organization_name = models.CharField(max_length=255)
    phone = models.CharField(max_length=15)
    logo = models.ImageField(
        upload_to="organization_logos/",
        blank=True,
        null=True
    )
    description = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.organization_name