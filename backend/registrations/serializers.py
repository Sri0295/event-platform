
from rest_framework import serializers
from .models import RegistrationForm, FormField
from .models import RegistrationForm, FormField, ParticipantRegistration

class FormFieldSerializer(serializers.ModelSerializer):

    class Meta:
        model = FormField
        fields = [
            'id',
            'label',
            'field_type',
            'required',
            'options',
            'order',
        ]
        read_only_fields = ['id']


class RegistrationFormSerializer(serializers.ModelSerializer):

    fields = FormFieldSerializer(many=True, read_only=True)

    class Meta:
        model = RegistrationForm
        fields = [
            'id',
            'event',
            'title',
            'description',
            'fields',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']



class ParticipantRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParticipantRegistration
        fields = [
            'id',
            'registration_id',
            'participant_name',
            'participant_email',
            'responses',
            'registered_at'
        ]
        read_only_fields = ['id', 'registration_id', 'registered_at']
