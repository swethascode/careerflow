from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Application
from .models import Interview
from .models import ResumeAnalysis

class ApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = [
            "id",
            "company",
            "role",
            "location",
            "status",
            "source",
            "created_at",
            "updated_at",
        ]

class InterviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Interview
        fields =[
            "id",
            "application",
            "company",
            "role",
            "interview_type",
            "scheduled_at",
            "platform",
            "created_at",
            "updated_at",

        ]

class SignupSerializer(serializers.ModelSerializer):
    name = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "name",
            "username",
            "email",
            "password",
        ]
    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value
    
    def create(self, validated_data):
        name = validated_data.pop("name")

        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=name,
        )

        return user
    
class ResumeAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeAnalysis
        fields = [
            "id",
            "file_name",
            "overall_score",
            "ats_readiness",
            "skills_score",
            "experience_score",
            "formatting_score",
            "word_count",
            "breakdown",
            "detected_skills",
            "strengths",
            "issues",
            "analyzed_at",
        ]