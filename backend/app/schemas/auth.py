from pydantic import BaseModel, EmailStr, Field, field_validator
import re


class RegisterRequest(BaseModel):

    name: str = Field(
        min_length=2,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=100
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, name: str):

        name = name.strip()

        if not re.fullmatch(r"[A-Za-z]+(?: [A-Za-z]+)*", name):
            raise ValueError(
                "Name must contain only letters and spaces"
            )

        return name

    @field_validator("password")
    @classmethod
    def validate_password(cls, password: str):

        if not re.search(r"[A-Z]", password):
            raise ValueError(
                "Password must contain at least one uppercase letter"
            )

        if not re.search(r"[a-z]", password):
            raise ValueError(
                "Password must contain at least one lowercase letter"
            )

        if not re.search(r"\d", password):
            raise ValueError(
                "Password must contain at least one number"
            )

        if not re.search(
            r"""[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/;'`~]""",
            password
        ):
            raise ValueError(
                "Password must contain at least one special character"
            )

        return password


class LoginRequest(BaseModel):
    email: EmailStr
    password: str