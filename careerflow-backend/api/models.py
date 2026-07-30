from django.contrib.auth.models import User
from django.db import models


class Application(models.Model):
    STATUS_CHOICES = [
        ("Applied", "Applied"),
        ("In Review", "In Review"),
        ("Interview", "Interview"),
        ("Offer", "Offer"),
        ("Rejected", "Rejected"),
    ]

    SOURCE_CHOICES = [
        ("LinkedIn", "LinkedIn"),
        ("Naukri", "Naukri"),
        ("Company Careers", "Company Careers"),
        ("Referral", "Referral"),
        ("Indeed", "Indeed"),
        ("Other", "Other"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="applications",
    )

    company = models.CharField(max_length=150)
    role = models.CharField(max_length=150)
    location = models.CharField(
        max_length=150,
        default="Remote",
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default="Applied",
    )

    source = models.CharField(
        max_length=50,
        choices=SOURCE_CHOICES,
        default="LinkedIn",
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.company} - {self.role}"
    
class Interview(models.Model):
    TYPE_CHOICES = [
        ("Technical Interview", "Technical Interview"),
        ("Behavioral Interview", "Behavioral Interview"),
        ("HR Interview", "HR Interview"),
    ]
    application = models.OneToOneField(
    Application,
    on_delete=models.CASCADE,
    related_name="interview",
    null=True,
    blank=True,
)
   

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="interviews",
    )

    company = models.CharField(max_length=150)
    role = models.CharField(max_length=150)

    interview_type = models.CharField(
        max_length=50,
        choices=TYPE_CHOICES,
        default="Technical Interview",
    )

    scheduled_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    platform = models.CharField(
        max_length=150,
        default="Not specified",
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.company} - {self.role}"
    
class ResumeAnalysis(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="resume_analyses",
    )

    file_name = models.CharField(
        max_length=255
    )

    overall_score = models.IntegerField(
        default=0
    )

    ats_readiness = models.IntegerField(
        default=0
    )

    skills_score = models.IntegerField(
        default=0
    )

    experience_score = models.IntegerField(
        default=0
    )

    formatting_score = models.IntegerField(
        default=0
    )

    word_count = models.IntegerField(
        default=0
    )

    breakdown = models.JSONField(
        default=dict,
        blank=True,
    )

    detected_skills = models.JSONField(
        default=list,
        blank=True,
    )

    strengths = models.JSONField(
        default=list,
        blank=True,
    )

    issues = models.JSONField(
        default=list,
        blank=True,
    )

    analyzed_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"{self.user.username} - "
            f"{self.file_name}"
        )
    
class UserProfile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="career_profile",
    )

    role = models.CharField(
        max_length=100,
        default="Job Seeker",
    )
    job_source = models.CharField(
        max_length=100,\
        default="LinkedIn",
    )
    interview_type = models.CharField(
        max_length=100,
        default="Technical Interview",
    )

    def __str__(self):
        return f"{self.user.username} - {self.role}"