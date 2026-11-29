.PHONY: test

test:
	node --test tests/*.test.js
	python3 -m unittest discover -s tests
