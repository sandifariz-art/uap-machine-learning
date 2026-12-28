"""Integration checks using the real saved models; run from the project root."""
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import app as backend


class ApplicationChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = backend.app.test_client()

    def test_frontend_models_and_metrics(self):
        with self.client.get('/') as response:
            self.assertEqual(response.status_code, 200)
        health = self.client.get('/api/health')
        self.assertEqual(health.status_code, 200)
        self.assertTrue(health.json['models_loaded'])
        overview = self.client.get('/api/overview')
        self.assertEqual(overview.status_code, 200)
        self.assertEqual(set(overview.json['metrics']), {'LSTM', 'GRU'})
        with self.client.get('/artifacts/training_history.png') as response:
            self.assertEqual(response.status_code, 200)

    def test_saved_baseline_evidence(self):
        bundle = backend.get_bundle()
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / 'experiment_results.json').write_text(json.dumps({
                'baseline_executed': True,
                'baseline': {'LSTM': {'accuracy': 0.8}, 'GRU': {'accuracy': 0.9}},
            }), encoding='utf-8')
            with patch.object(backend, 'MODELS_DIR', root), patch.object(backend, 'get_bundle', return_value=bundle):
                response = self.client.get('/api/overview')
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json['experiments'][0]['evidence'], 'Artefak eksperimen ulang')
            self.assertEqual(response.json['experiments'][0]['lstm_acc'], '80.00%')

    def test_positive_negative_predictions(self):
        for text, expected in [
            ('The hotel was excellent with clean rooms and friendly helpful staff.', 1),
            ('The room was dirty and disgusting and the staff were rude and unhelpful.', 0),
        ]:
            with self.subTest(text=text):
                r = self.client.post('/api/predict', json={'text': text, 'explain': False})
                self.assertEqual(r.status_code, 200)
                for model in ['lstm', 'gru']:
                    self.assertEqual(r.json[model]['predicted_class'], expected)
                    self.assertAlmostEqual(r.json[model]['prob_positive'] + r.json[model]['prob_negative'], 1)

    def test_lime_for_both_models(self):
        for name in ['GRU', 'LSTM']:
            with self.subTest(model=name):
                r = self.client.post('/api/predict', json={
                    'text': 'The room was clean and the staff were friendly.',
                    'explain': True, 'explain_model': name,
                })
                self.assertEqual(r.status_code, 200)
                self.assertEqual(r.json['lime']['model'], name)
                self.assertEqual(r.json['lime']['target_class'], 'Positif')
                self.assertTrue(r.json['lime']['weights'])

    def test_batch_csv_txt_and_limit(self):
        for filename, data, count in [
            ('reviews.csv', b'review\nClean room and friendly staff\nDirty room and rude staff\n', 2),
            ('reviews.txt', b'Great location and excellent staff\n1234\n\nDirty rooms and bad service', 2),
            ('reviews.txt', b'Clean room and friendly staff\n' * 201, 200),
        ]:
            with self.subTest(filename=filename, count=count):
                r = self.client.post('/api/predict-batch', data={'file': (io.BytesIO(data), filename)})
                self.assertEqual(r.status_code, 200)
                self.assertEqual(r.json['count'], count)
                self.assertEqual(r.json['truncated'], count == 200)

    def test_invalid_inputs_return_json(self):
        for payload in [[], {'text': None}, {'text': ''}, {'text': '123'},
                        {'text': 'a review', 'num_features': 'invalid'},
                        {'text': 'a review', 'explain': 'false'},
                        {'text': 'a review', 'explain_model': 'OTHER'}]:
            with self.subTest(payload=payload):
                r = self.client.post('/api/predict', json=payload)
                self.assertEqual(r.status_code, 400)
                self.assertIn('error', r.json)
        for filename, data in [('empty.csv', b''), ('bad.txt', b'\xff'), ('bad.exe', b'abc')]:
            r = self.client.post('/api/predict-batch', data={'file': (io.BytesIO(data), filename)})
            self.assertEqual(r.status_code, 400)
            self.assertIn('error', r.json)
        r = self.client.post('/api/predict-batch', data={'file': (io.BytesIO(b'x' * (5 * 1024 * 1024)), 'large.txt')})
        self.assertEqual(r.status_code, 413)
        self.assertIn('error', r.json)


if __name__ == '__main__':
    unittest.main(verbosity=2)
