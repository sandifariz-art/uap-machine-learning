"""Compatibility entry point for hosts configured with `gunicorn main:app`."""

from app import app

__all__ = ["app"]
