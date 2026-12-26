.DEFAULT_GOAL := help
HOST ?= 127.0.0.1
PORT ?= 4381
.PHONY: help install run check
help:
	@echo 'make install | make run [HOST=IP] | make check'
install:
	@node -e "if(Number(process.versions.node.split('.')[0])<18)process.exit(1)"
run: install
	HOST=$(HOST) PORT=$(PORT) node tools/serve.cjs
check: install
	@for file in *.js tools/*.cjs; do node --check "$$file" || exit 1; done
	node tools/check.cjs
