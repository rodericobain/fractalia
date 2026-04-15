.PHONY: install dev build test seed migrate up down logs

install:
	npm install

dev:
	npm run dev

build:
	npm run build

test:
	npm run test

seed:
	npm run seed

migrate:
	npm run migrate

up:
	npm run compose:up

down:
	npm run compose:down

logs:
	npm run compose:logs
