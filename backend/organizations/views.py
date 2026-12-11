from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.authtoken.models import Token

from django.contrib.auth import authenticate, get_user_model
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from rest_framework.permissions import IsAuthenticated

from .serializers import OrganizationSignupSerializer


class OrganizationSignupView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = OrganizationSignupSerializer(
            data=request.data
        )

        if serializer.is_valid():
            organization = serializer.save()

            token, created = Token.objects.get_or_create(
                user=organization.user
            )

            return Response({
                "message": "Organization registered successfully!",
                "token": token.key,
                "organization": {
                    "id": organization.id,
                    "name": organization.organization_name,
                    "email": organization.user.email,
                    "phone": organization.phone
                }
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

User = get_user_model()


class OrganizationLoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response(
                {"error": "Email and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.filter(
            email__iexact=email
        ).first()

        if user is None:
            return Response(
                {"error": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        authenticated_user = authenticate(
            request,
            username=user.username,
            password=password
        )

        if authenticated_user is None:
            return Response(
                {"error": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        token, created = Token.objects.get_or_create(
            user=authenticated_user
        )

        return Response({
            "message": "Login successful!",
            "token": token.key,
            "organization": {
                "id": authenticated_user.organization.id,
                "name": authenticated_user.organization.organization_name,
                "email": authenticated_user.email
            }
        }, status=status.HTTP_200_OK)



class OrganizationLogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.auth.delete()
        return Response(
            {"message": "Logout successful!"},
            status=status.HTTP_200_OK
        )