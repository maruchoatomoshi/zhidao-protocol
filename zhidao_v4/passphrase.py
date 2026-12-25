"""Пароль, который ребёнок перепечатает с бумажки: `panda-mango-river-47`.

Три простых слова и две цифры без похожих знаков. Подбор по сети
останавливают блокировка после пяти ошибок и лимит входа по адресу;
в базе лежит только scrypt-хэш.
"""
from __future__ import annotations

import secrets

WORDS = tuple("""
panda tiger zebra koala camel horse sheep goose mouse snake whale shark crab
frog duck swan deer bear wolf lynx seal moth hawk crane parrot rabbit turtle
dragon monkey donkey beaver badger falcon salmon pigeon gecko lemur otter puma
mango lemon melon peach grape apple banana cherry papaya guava coconut kiwi
plum pear date fig rice tea bread honey sugar cocoa mint corn bean
river ocean beach coral island wave sand stone rock hill cave lake pond rain
snow wind cloud storm star moon sun sky dawn dusk frost mist leaf tree palm
bamboo lotus tulip rose daisy grass moss seed root branch forest garden meadow
red blue green pink gold silver amber violet white orange
boat ship train plane rocket bike kite drum bell flute harp lamp map flag
key book pen cup hat sock shoe coat ring crown mask tent bridge tower gate
robot pixel magic puzzle secret signal planet comet meteor orbit galaxy
""".split())


def passphrase() -> str:
    words = [secrets.choice(WORDS) for _ in range(3)]
    digits = "".join(secrets.choice("23456789") for _ in range(2))
    return "-".join([*words, digits])


PIN_LENGTH = 8


def pin() -> str:
    """Пароль участника поездки: восемь цифр (решение владельца 2026-12-25).

    Ребёнок копирует его из переписки или набирает на цифровой клавиатуре.
    Перебор останавливают блокировка после пяти ошибок и лимит входа по адресу.
    """
    return str(secrets.choice("123456789")) + "".join(secrets.choice("0123456789") for _ in range(PIN_LENGTH - 1))
