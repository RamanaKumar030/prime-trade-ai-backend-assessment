from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.product import Product
from app.models.user import User, UserRole
from app.schemas.product import ProductCreate, ProductUpdate


def list_products(db: Session, current_user: User) -> list[Product]:
    query = db.query(Product).order_by(Product.created_at.desc())
    if current_user.role == UserRole.ADMIN:
        return query.all()
    return query.filter(Product.owner_id == current_user.id).all()


def create_product(db: Session, payload: ProductCreate, current_user: User) -> Product:
    product = Product(**payload.model_dump(), owner_id=current_user.id)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def get_product_or_404(db: Session, product_id: int) -> Product:
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


def ensure_product_access(product: Product, current_user: User) -> None:
    if current_user.role == UserRole.ADMIN:
        return
    if product.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only access your own products")


def update_product(db: Session, product_id: int, payload: ProductUpdate, current_user: User) -> Product:
    product = get_product_or_404(db, product_id)
    ensure_product_access(product, current_user)
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product


def delete_product(db: Session, product_id: int, current_user: User) -> None:
    product = get_product_or_404(db, product_id)
    ensure_product_access(product, current_user)
    db.delete(product)
    db.commit()
