"""Reproducción aislada del desfase de reloj. Firma y claims ficticios, sin DB ni red."""
import datetime
import unittest
from types import SimpleNamespace
from unittest import mock

import jwt
from cryptography.hazmat.primitives.asymmetric import rsa
from apis.access import keycloak

NOW = 1800000000
KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
OTHER_KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)


class FixedDatetime(datetime.datetime):
    @classmethod
    def now(cls, tz=None):
        return datetime.datetime.fromtimestamp(NOW, tz or datetime.timezone.utc)


class ClockSkewRegression(unittest.TestCase):
    def setUp(self):
        self.addCleanup(mock.patch.stopall)
        mock.patch.object(keycloak, '_config', return_value={
            'issuer': 'https://issuer.example.invalid/realm/test', 'client_id': 'ux-fixture',
            'verify': True, 'secret': 'fixture-only'}).start()
        mock.patch.object(keycloak, '_jwks_client', return_value=SimpleNamespace(
            get_signing_key_from_jwt=lambda raw: SimpleNamespace(key=KEY.public_key()))).start()
        mock.patch('jwt.api_jwt.datetime', FixedDatetime).start()

    def token(self, key=KEY, **changes):
        claims = {'iss': 'https://issuer.example.invalid/realm/test', 'aud': 'ux-fixture',
                  'sub': 'fixture', 'email': 'ux@example.invalid', 'nonce': 'fixture-nonce',
                  'iat': NOW, 'exp': NOW + 300}
        claims.update(changes)
        return jwt.encode(claims, key, algorithm='RS256')

    def test_01_issued_two_seconds_ahead_is_accepted_with_proposed_tolerance(self):
        self.assertEqual(keycloak.verify_id_token(self.token(iat=NOW + 2), nonce='fixture-nonce').sub, 'fixture')

    def test_02_issued_ten_seconds_ahead_is_rejected(self):
        with self.assertRaises(keycloak.KeycloakError):
            keycloak.verify_id_token(self.token(iat=NOW + 10), nonce='fixture-nonce')

    def test_03_expired_ten_seconds_ago_is_rejected(self):
        with self.assertRaises(keycloak.KeycloakError):
            keycloak.verify_id_token(self.token(iat=NOW - 300, exp=NOW - 10), nonce='fixture-nonce')

    def test_04_other_signature_is_rejected(self):
        with self.assertRaises(keycloak.KeycloakError):
            keycloak.verify_id_token(self.token(key=OTHER_KEY), nonce='fixture-nonce')

    def test_05_other_nonce_is_rejected(self):
        with self.assertRaises(keycloak.KeycloakError):
            keycloak.verify_id_token(self.token(nonce='other'), nonce='fixture-nonce')

    def test_06_other_audience_is_rejected(self):
        with self.assertRaises(keycloak.KeycloakError):
            keycloak.verify_id_token(self.token(aud='other'), nonce='fixture-nonce')

    def test_07_other_issuer_is_rejected(self):
        with self.assertRaises(keycloak.KeycloakError):
            keycloak.verify_id_token(self.token(iss='https://other.example.invalid'), nonce='fixture-nonce')

result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(ClockSkewRegression))
if not result.wasSuccessful():
    raise SystemExit(1)
