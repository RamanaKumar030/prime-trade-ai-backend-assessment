from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import Message
from app.schemas.product import ProductCreate, ProductPublic, ProductUpdate
from app.services.product_service import create_product, delete_product, get_product_or_404, ensure_product_access, list_products, update_product

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("/", response_model=list[ProductPublic])
def get_products(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return list_products(db, current_user)


@router.post("/", response_model=ProductPublic, status_code=status.HTTP_201_CREATED)
def add_product(payload: ProductCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return create_product(db, payload, current_user)


@router.get("/{product_id}", response_model=ProductPublic)
def get_product(product_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    product = get_product_or_404(db, product_id)
    ensure_product_access(product, current_user)
    return product


@router.put("/{product_id}", response_model=ProductPublic)
def edit_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return update_product(db, product_id, payload, current_user)


@router.delete("/{product_id}", response_model=Message)
def remove_product(product_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    delete_product(db, product_id, current_user)
    return {"message": "Product deleted successfully"}
