from django.urls import path
from . import views

urlpatterns = [
    path(
        "test/",
        views.test_api,
        name="test_api",
    ),

    path(
        "signup/",
        views.signup_api,
        name="signup_api",
    ),

    path(
        "login/",
        views.login_api,
        name="login_api",
    ),

    path(
        "demo-login/",
        views.demo_login_api,
        name="demo_login_api",
    ),

    path(
        "applications/",
        views.applications_api,
        name="applications_api",
    ),

    path(
        "applications/<int:pk>/",
        views.application_detail_api,
        name="application_detail_api",
    ),
    path(
    "interviews/",
    views.interviews_api,
    name="interviews_api",
),

path(
    "interviews/<int:pk>/",
    views.interview_detail_api,
    name="interview_detail_api",
),

path(
    "resume-analyses/",
    views.resume_analyses_api,
    name="resume_analyses_api",
),
path(
    "profile/",
    views.profile_api,
    name="profile_api",
),
path(
    "preferences/",
    views.preferences_api,
    name="preferences_api",
),
path(
    "clear-data/",
    views.clear_data_api,
    name="clear_data_api",
),
path(
    "reset-account/",
    views.reset_account_api,
    name="reset_account_api",
),
]