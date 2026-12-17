from pydantic import BaseModel, EmailStr, Field, model_validator

from app.schemas.user import UserRead


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)

    @model_validator(mode="after")
    def validate_distinct(self) -> "ChangePasswordRequest":
        if self.new_password == self.current_password:
            raise ValueError("La nuova password deve essere diversa da quella attuale")
        return self


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserRead
