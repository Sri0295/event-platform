from rest_framework import serializers
from django.contrib.auth.models import User
from django.db import transaction
from .models import Organization


class OrganizationSignupSerializer(serializers.ModelSerializer):

    email = serializers.EmailField(
        write_only=True
    )

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = Organization
        fields = [
            'organization_name',
            'email',
            'phone',
            'password',
            'logo',
            'description'
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Email already registered."
            )
        return value

    @transaction.atomic
    def create(self, validated_data):

        email = validated_data.pop('email')
        password = validated_data.pop('password')

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password
        )

        organization = Organization.objects.create(
            user=user,
            **validated_data
        )

        return organization     