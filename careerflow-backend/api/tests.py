from rest_framework.test import APITestCase

PASSWORD = "Blue-River-92"


class AccountTests(APITestCase):
    def signup(self, email, password=PASSWORD):
        return self.client.post("/api/signup/", {
            "name": "Test", "username": email, "email": email, "password": password,
        }, format="json")

    def login(self, email):
        return self.client.post("/api/login/", {
            "email": email, "password": PASSWORD,
        }, format="json")

    def test_interviews_need_login(self):
        response = self.client.get("/api/interviews/")
        self.assertEqual(response.status_code, 401)

    def test_weak_password_is_rejected(self):
        response = self.signup("a@example.com", password="1")
        self.assertEqual(response.status_code, 400)

    def test_cannot_take_another_users_email(self):
        self.signup("a@example.com")
        self.signup("b@example.com")
        token = self.login("b@example.com").data["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")

        response = self.client.put("/api/profile/", {
            "name": "B", "email": "A@example.com", "role": "Developer",
        }, format="json")

        self.assertEqual(response.status_code, 400)
        self.client.credentials()
        self.assertEqual(self.login("a@example.com").status_code, 200)
    def test_demo_login_gives_fresh_sample_data(self):
        for _ in range(2):
            response = self.client.post("/api/demo-login/")
            self.assertEqual(response.status_code, 200)
            token = response.data["token"]

            self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
            self.assertEqual(len(self.client.get("/api/applications/").data), 4)
            self.assertEqual(len(self.client.get("/api/interviews/").data), 1)
            self.client.post("/api/applications/", {
                "company": "Extra", "role": "Extra",
            }, format="json")
            self.client.credentials()
