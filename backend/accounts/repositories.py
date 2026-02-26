from typing import Optional
from accounts.models import User


from django.db.models import Q
from accounts.models import User


class UserRepository:
    @staticmethod
    def get_by_id(user_id: int) -> Optional[User]:
        try:
            return User.objects.get(id=user_id)
        except User.DoesNotExist:
            return None

    @staticmethod
    def get_by_identifier(identifier: str) -> Optional[User]:
        """
        Gets a user by email, username, or phone in a single DB hit.
        """
        try:
            return User.objects.get(
                Q(email=identifier) | 
                Q(username=identifier) | 
                Q(phone=identifier)
            )
        except User.DoesNotExist:
            return None
        except User.MultipleObjectsReturned:
            # In case of duplicates, return the first one (should be avoided by constraints)
            return User.objects.filter(
                Q(email=identifier) | 
                Q(username=identifier) | 
                Q(phone=identifier)
            ).first()
