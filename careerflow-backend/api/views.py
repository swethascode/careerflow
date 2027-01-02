from datetime import timedelta

from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authtoken.models import Token 
from rest_framework.permissions import IsAuthenticated

from .serializers import SignupSerializer
from django.contrib.auth import authenticate
from .models import Application
from .serializers import ApplicationSerializer
from .models import Application, Interview
from .serializers import (
    ApplicationSerializer,
    InterviewSerializer,
)
from .models import Application, Interview, ResumeAnalysis

from .serializers import (
    ApplicationSerializer,
    InterviewSerializer,
    ResumeAnalysisSerializer,
    )
from .models import UserProfile
@api_view(["GET"])
def test_api(request):
    return Response({
        "message": "CareerFlow backend is working"
    })

@api_view(["POST"])
def login_api(request):
    email = request.data.get("email", "").strip().lower()
    password = request.data.get("password", "")

    if not email or not password:
        return Response(
            {
                "message": "Email and password are required."
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        user_obj = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response(
            {
                "message": "Incorrect email or password."
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )

    user = authenticate(
        username=user_obj.username,
        password=password,
    )

    if user is None:
        return Response(
            {
                "message": "Incorrect email or password."
            },
            status=status.HTTP_401_UNAUTHORIZED,
        )
    token, _ = Token.objects.get_or_create(
    user=user
)

    return Response(
        {
            "message": "Login successful",
            "token": token.key,
            "user": {
                "name": user.first_name or "User",
                "email": user.email,
                "role": getattr(
                    getattr(
                        user,
                        "career_profile",
                        None,
                    ),
                    "role",
                    "Job Seeker",
                ),
            },
        },
                status=status.HTTP_200_OK,
    )
    


@api_view(["POST"])
def signup_api(request):
    serializer = SignupSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()

        return Response(
            {
                "message": "Account created successfully"
            },
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def applications_api(request):

    if request.method == "GET":
        try:
            applications = Application.objects.filter(
                user=request.user
            ).order_by("-created_at")

            serializer = ApplicationSerializer(
                applications,
                many=True,
            )

            return Response(serializer.data)

        except Exception as error:
            print(
                "APPLICATION GET ERROR:",
                repr(error),
                flush=True,
            )

            return Response(
                {
                    "message": "Could not load applications.",
                    "error": str(error),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    serializer = ApplicationSerializer(
        data=request.data
    )

    if serializer.is_valid():
        serializer.save(
            user=request.user
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )

    if serializer.is_valid():
       
        serializer.save(user=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["PUT", "DELETE"])
@permission_classes([IsAuthenticated])
def application_detail_api(request, pk):
    try:
        application = Application.objects.get(pk=pk, user=request.user,)
    except Application.DoesNotExist:
        return Response(
            {
                "message": "Application not found."
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "PUT":
        serializer = ApplicationSerializer(
            application,
            data=request.data,
        )

        if serializer.is_valid():
            serializer.save()

            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    application.delete()

    return Response(
        status=status.HTTP_204_NO_CONTENT
    )
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def interviews_api(request):
    if request.method == "GET":
        interviews = Interview.objects.filter(user=request.user).order_by(
            "-created_at"
        )

        serializer = InterviewSerializer(
            interviews,
            many=True,
        )

        return Response(serializer.data)

    serializer = InterviewSerializer(
        data=request.data
    )

    if serializer.is_valid():
      

        serializer.save(user=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["PUT", "DELETE"])
@permission_classes([IsAuthenticated])
def interview_detail_api(request, pk):
    try:
        interview = Interview.objects.get(pk=pk, user=request.user,)
    except Interview.DoesNotExist:
        return Response(
            {"message": "Interview not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "PUT":
        serializer = InterviewSerializer(
            interview,
            data=request.data,
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK,)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    interview.delete()

    return Response(
        status=status.HTTP_204_NO_CONTENT
    )
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def resume_analyses_api(request):
    if request.method == "GET":
        analyses = ResumeAnalysis.objects.filter(user=request.user).order_by(
            "-analyzed_at"
        )

        serializer = ResumeAnalysisSerializer(
            analyses,
            many=True,
        )

        return Response(serializer.data)

    serializer = ResumeAnalysisSerializer(
        data=request.data
    )

    if serializer.is_valid():
      
        serializer.save(user=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )
@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def profile_api(request):
    user = request.user

    profile, _ = UserProfile.objects.get_or_create(
        user=user
    )

    if request.method == "GET":
        return Response({
            "name": user.first_name or user.username,
            "email": user.email,
            "role": profile.role or "Job Seeker",
        })

    name = request.data.get(
        "name",
        ""
    ).strip()

    email = request.data.get(
        "email",
        ""
     ).strip().lower()

    role = request.data.get(
        "role",
        "Job Seeker"
    ).strip()

    if not name:
        return Response(
            {
                "message": "Name is required."
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not email:
        return Response(
            {
                "message": "Email is required."
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
        return Response(
            {"message":"This email is already used by another account."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.first_name = name
    user.email = email
    user.save()

    profile.role = role
    profile.save()

    return Response({
        "name": user.first_name,
        "email": user.email,
        "role": profile.role,
    })

@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def preferences_api(request):
    user = request.user
    if not user:
        return Response(
            {"message": "User not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    profile, _ = UserProfile.objects.get_or_create(
        user=user
    )

    if request.method == "GET":
        return Response({
            "jobSource": profile.job_source,
            "interviewType": profile.interview_type,
        })

    job_source = request.data.get(
        "jobSource",
        "LinkedIn",
    )

    interview_type = request.data.get(
        "interviewType",
        "Technical Interview",
    )

    profile.job_source = job_source
    profile.interview_type = interview_type
    profile.save()

    return Response({
        "jobSource": profile.job_source,
        "interviewType": profile.interview_type,
    })
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def clear_data_api(request):
    user =request.user

    if not user:
        return Response(
            {"message": "User not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    Application.objects.filter(
        user=user
    ).delete()

    Interview.objects.filter(
        user=user
    ).delete()

    ResumeAnalysis.objects.filter(
        user=user
    ).delete()

    return Response(
        {
            "message":
                "CareerFlow activity data cleared."
        },
        status=status.HTTP_200_OK,
    )
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def reset_account_api(request):
    user = request.user

    if not user:
        return Response(
            {"message": "User not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    Application.objects.filter(user=user).delete()
    Interview.objects.filter(user=user).delete()
    ResumeAnalysis.objects.filter(user=user).delete()

    UserProfile.objects.filter(user=user).delete()

    user.delete()

    return Response(
        {"message": "CareerFlow account reset successfully."},
        status=status.HTTP_200_OK,
    )


# Opens a shared demo account, so visitors can try the app without signing up.
# The sample data is reset each time someone starts the demo.
@api_view(["POST"])
def demo_login_api(request):
    user, created = User.objects.get_or_create(username="demo")

    if created:
        # No one can log in to this account with a password
        user.set_unusable_password()

    user.first_name = "Demo User"
    user.email = "demo@careerflow.example"
    user.save()

    UserProfile.objects.update_or_create(
        user=user,
        defaults={"role": "Full Stack Developer"},
    )

    # Remove what the last visitor added, then add the sample data
    Interview.objects.filter(user=user).delete()
    Application.objects.filter(user=user).delete()
    ResumeAnalysis.objects.filter(user=user).delete()

    samples = [
        ("Sample Software", "React Developer", "Applied"),
        ("Example Web Studio", "Junior Web Developer", "In Review"),
        ("Demo Tech", "Python Developer", "Interview"),
        ("Test Systems", "Full Stack Trainee", "Offer"),
    ]

    for company, role, application_status in samples:
        application = Application.objects.create(
            user=user,
            company=company,
            role=role,
            status=application_status,
        )

        if application_status == "Interview":
            Interview.objects.create(
                user=user,
                application=application,
                company=company,
                role=role,
                scheduled_at=timezone.now() + timedelta(days=3),
                platform="Google Meet",
            )

    token, _ = Token.objects.get_or_create(user=user)

    return Response({"token": token.key})
