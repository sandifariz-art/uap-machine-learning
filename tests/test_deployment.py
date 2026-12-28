"""Check the production entry points and boot hook without running Unix Gunicorn."""

import os
import runpy
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

import app as backend
import main

ROOT = Path(__file__).resolve().parents[1]


class DeploymentChecks(unittest.TestCase):
    def test_legacy_main_uses_the_same_flask_application(self):
        self.assertIs(main.app, backend.app)

    def test_dynamic_port_and_model_boot(self):
        with patch.dict(os.environ, {"PORT": "9876"}):
            config = runpy.run_path(str(ROOT / 'gunicorn.conf.py'))
        self.assertEqual(config['bind'], '0.0.0.0:9876')
        self.assertEqual(config['workers'], 1)
        config['post_worker_init'](SimpleNamespace(log=Mock()))
        self.assertIsNotNone(backend.get_bundle().lstm_model)
        self.assertIsNotNone(backend.get_bundle().gru_model)

    def test_missing_frontend_stops_deployment(self):
        config = runpy.run_path(str(ROOT / 'gunicorn.conf.py'))
        with tempfile.TemporaryDirectory() as directory:
            with patch.object(backend, 'FRONTEND_DIST', Path(directory)):
                with self.assertRaisesRegex(RuntimeError, 'Frontend build missing'):
                    config['post_worker_init'](SimpleNamespace(log=Mock()))
