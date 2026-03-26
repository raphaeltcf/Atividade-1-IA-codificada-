.PHONY: docker-up docker-down docker-build docker-logs docker-clean help

help:
	@echo "Sistema de Provas - Docker Commands"
	@echo "===================================="
	@echo ""
	@echo "make docker-up       - Iniciar containers"
	@echo "make docker-down     - Parar containers"
	@echo "make docker-build    - Build das imagens"
	@echo "make docker-rebuild  - Rebuild sem cache"
	@echo "make docker-logs     - Ver todos os logs"
	@echo "make docker-logs-api - Ver logs da API"
	@echo "make docker-logs-web - Ver logs do Web"
	@echo "make docker-restart  - Reiniciar containers"
	@echo "make docker-clean    - Limpar tudo"
	@echo "make docker-shell-api - Shell no container API"
	@echo "make docker-shell-web - Shell no container Web"
	@echo ""

docker-up:
	npm run docker:up

docker-down:
	npm run docker:down

docker-build:
	npm run docker:build

docker-rebuild:
	npm run docker:rebuild

docker-logs:
	npm run docker:logs

docker-logs-api:
	npm run docker:logs:api

docker-logs-web:
	npm run docker:logs:web

docker-restart:
	npm run docker:restart

docker-clean:
	npm run docker:clean

docker-shell-api:
	docker-compose exec api sh

docker-shell-web:
	docker-compose exec web sh

# Verificar status
docker-ps:
	docker-compose ps

# Remover volumes
docker-prune:
	docker system prune -a --volumes

# Status detalhado
docker-status:
	@echo "Containers:"
	@docker-compose ps
	@echo ""
	@echo "Networks:"
	@docker network ls | grep sistema-provas
	@echo ""
	@echo "Images:"
	@docker images | grep sistema-provas
