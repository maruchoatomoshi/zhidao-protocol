import unittest
import uuid
from unittest.mock import patch
import test_v4_shop as base
from zhidao_v4 import virus


class StreetTests(unittest.TestCase):
    setUp, tearDown = base.ShopTests.setUp, base.ShopTests.tearDown
    sql, buy = base.ShopTests.sql, base.ShopTests.buy
    path_api = '/api/v4/seasons/1/shop/street'

    def view(self, user='alice'):
        res = self.clients[user].get(self.path_api)
        self.assertEqual(res.status_code, 200, res.text)
        return res.json()

    def use(self, code, key=None, **args):
        return self.clients['alice'].post(self.path_api, json=dict(code=code, **args), headers={
            'X-CSRF-Token': self.tokens['alice'], 'X-Idempotency-Key': key or uuid.uuid4().hex})

    def test_purchase_equip_and_recycle(self):
        key = uuid.uuid4().hex
        for _ in range(2):
            self.assertEqual(self.buy('aqua', key=key).json()['stars'], 440)
        self.assertEqual(self.buy('aqua').status_code, 409)
        self.assertEqual(self.use('classic', wear=True).status_code, 409)
        self.assertEqual(self.use('aqua', wear=True).status_code, 200)
        self.assertEqual(self.view()['owned']['aqua']['worn'], 'theme')
        self.buy('melt')
        self.assertEqual(self.use('melt', item='aqua').status_code, 200)
        self.assertEqual(list(self.view()['owned']), ['paint'])
        self.buy('coin')
        self.assertEqual(self.use('paint', item='coin', tint='pink').status_code, 200)
        self.assertEqual(self.view()['owned']['coin']['tint'], 'pink')
        self.assertEqual(self.view()['owned']['paint']['qty'], 1)

    def test_gift_replay_and_membership(self):
        for code in ('wrap','pearl','post','post'):
            self.assertEqual(self.buy(code).status_code, 200)
        self.assertEqual(self.use('wrap', recipient=self.ids['stranger'], item='pearl').status_code,403)
        self.assertIn('pearl',self.view()['owned'])
        key = uuid.uuid4().hex
        for _ in range(2):
            self.assertEqual(self.use('wrap',key,recipient=self.ids['boris'],item='pearl').status_code,200)
        self.assertNotIn('pearl',self.view()['owned'])
        self.assertEqual(self.view('boris')['owned']['pearl']['qty'],1)
        self.use('post',recipient=self.ids['boris'])
        mail = self.view('boris')['mail']
        self.assertEqual(len(mail),2)
        self.assertNotIn('sender',mail[1])
        self.assertEqual(self.use('read',letter=mail[1]['id']).status_code,404)

    def test_zero_access(self):
        self.sql("INSERT INTO v4_zero_season(season_id,forced_day,updated_at) VALUES(1,1,'test')")
        self.assertEqual(self.buy('glitch').status_code,409)
        self.sql('UPDATE v4_zero_season SET forced_day=12')
        self.assertEqual(self.view()['mode'],'blackout')
        shop_state = self.clients['alice'].get('/api/v4/seasons/1/shop').json()
        self.assertTrue(shop_state['offline'])
        # «Автомат дня» тоже молчит: ни списания, ни покупки.
        stars = self.view()['stars']
        for offer in shop_state['vitrine'][:2]:
            res = self.buy(offer['code'])
            self.assertEqual((res.status_code, res.json()['detail']), (409, 'Автомат отключён.'), res.text)
        self.assertEqual(self.view()['stars'], stars)
        self.assertEqual(self.buy('glitch').status_code,200)
        self.assertEqual(self.buy('crt').status_code,409)
        self.sql('UPDATE v4_zero_season SET forced_day=13')
        self.assertEqual(self.buy('crt').status_code,200)

    def test_automatic_protection_once(self):
        self.buy('vaccine')
        a,b=self.ids['alice'],self.ids['boris']
        conn=base.connect_database(self.path)
        with base.immediate_transaction(conn), patch.object(virus._rng,'random',return_value=0):
            virus._infect(conn,1,b,virus.utcnow())
            self.assertEqual(virus.spread(conn,1,a,b)[a],'blocked')
            self.assertEqual(virus.spread(conn,1,a,b)[a],'caught')
        conn.close()
