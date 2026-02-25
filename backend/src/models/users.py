from typing import Union
from .common import CommonModel
from typing import Literal


class User(CommonModel):
    username: str
    email: Union[str, None] = None
    full_name: Union[str, None] = None
    disabled: Union[bool, None] = None
    role: Literal["user", "admin"] = "user"


class UserInDB(User):
    hashed_password: str
