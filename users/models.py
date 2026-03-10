from django.db import models

class Credential(models.Model):
    email = models.CharField(max_length=255, unique=True)
    password = models.CharField(max_length=255)
    # Add this new field for the OTP
    otp = models.CharField(max_length=6, blank=True, null=True)

    def __str__(self):
        return self.email