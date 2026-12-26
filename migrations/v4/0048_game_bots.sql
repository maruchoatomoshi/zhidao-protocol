-- Боты за столом: учётки без логина и роли. Таблица отличает их от людей,
-- чтобы они не попадали в списки учёток и чтобы комната без людей закрывалась.
CREATE TABLE v4_bot_accounts (
    account_id INTEGER PRIMARY KEY REFERENCES v4_accounts(id)
);
