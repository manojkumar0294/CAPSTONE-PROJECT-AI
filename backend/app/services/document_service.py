import cloudinary
import cloudinary.uploader
from app.config import settings


def configure_cloudinary():
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


def upload_pdf_to_cloudinary(pdf_bytes: bytes, filename: str) -> dict:
    """Upload a PDF file to Cloudinary and return the result."""
    configure_cloudinary()
    result = cloudinary.uploader.upload(
        pdf_bytes,
        folder="documind/pdfs",
        resource_type="raw",
        public_id=filename.rsplit(".", 1)[0],
        use_filename=True,
        unique_filename=True,
        overwrite=False,
    )
    return {
        "url": result.get("secure_url", ""),
        "public_id": result.get("public_id", ""),
    }


def delete_from_cloudinary(public_id: str) -> bool:
    """Delete a file from Cloudinary."""
    configure_cloudinary()
    result = cloudinary.uploader.destroy(public_id, resource_type="raw")
    return result.get("result") == "ok"
