from app.db.session import Base, engine
from app.models.user import User
from app.models.product import Product


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
