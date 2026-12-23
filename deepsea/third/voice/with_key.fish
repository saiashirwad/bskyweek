#!/usr/bin/env fish
# usage: with_key.fish <command ...>
# Runs a command with GEMINI_API_KEY from the client's own env file. The key is never printed or written anywhere.
source ~/.config/shell/env.fish >/dev/null 2>&1
set -q GEMINI_API_KEY; or begin; echo "GEMINI_API_KEY is not set" >&2; exit 1; end
exec $argv
