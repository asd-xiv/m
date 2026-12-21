// NAME
//   asd14-m logs - Print the folder of the logs of asd14-m
//
// SYNOPSIS
//   asd14-m logs
//
// DESCRIPTION
//   Prints the folder before the first run too, when it does not exist yet.
//
// OPTIONS
//   -h, --help   Print this help
//
// ENVIRONMENT
//   XDG_STATE_HOME   The parent folder of the logs, ~/.local/state when empty
//
// FILES
//   $XDG_STATE_HOME/asd14-m/<command>.jsonl
//       The log of list, fn, type and find, one run per line. A line of
//       fn.jsonl:
//
//       {"time":"2026-12-21T13:52:54.399Z","version":"14.7.0","command":"fn",
//       "params":["filterWith","uniq"],"exitCode":4,"found":["filterWith"],
//       "missing":["uniq"]}
//
//       A line of find.jsonl:
//
//       {"time":"2026-12-21T13:52:55.312Z","version":"14.7.0",
//       "command":"find","params":["split an array by a predicate"],
//       "exitCode":0,"model":"jev-1.16.0","content":"jsdoc",
//       "usecase":"split an array by a predicate","maxCount":3,
//       "minProbability":0.7,"inputTokens":52296,"durationMs":412,
//       "hits":["partition","partitionWith"],
//       "answers":{"all":0.01,…,"partition":0.98,…}}
//
// EXAMPLES
//   asd14-m logs
//   # => /home/ada/.local/state/asd14-m
//
//   # Each search, the oldest first, with the functions it printed
//   jq -r '"\(.usecase): \(.hits | join(", "))"' "$(asd14-m logs)/find.jsonl"
//   # => split an array by a predicate: partition, partitionWith
//   # => combine two lists:
//
//   # The usecases no function passed, the jobs @asd14/m may lack
//   jq -r 'select(.hits == []) | .usecase' "$(asd14-m logs)/find.jsonl"
//   # => combine two lists
//
//   # The 3 most probable functions of the last search
//   tail -n 1 "$(asd14-m logs)/find.jsonl" |
//     jq -c '.answers | to_entries | sort_by(-.value) | .[:3] | from_entries'
//   # => {"unite":0.51,"uniteBy":0.29,"reduce":0.21}
//
//   # The names fn cannot find, which developers expect @asd14/m to have
//   jq -r '.missing[]?' "$(asd14-m logs)/fn.jsonl" | sort | uniq -c | sort -rn
//   # =>       2 uniq
//
//   # The functions fn prints, the most asked first
//   jq -r '.found[]?' "$(asd14-m logs)/fn.jsonl" | sort | uniq -c | sort -rn
//   # =>       2 filterWith
//   # =>       1 unite
//
//   # The runs of fn that ask for uniq
//   grep -w uniq "$(asd14-m logs)/fn.jsonl"
//   # => {"time":"2026-12-21T13:52:54.399Z",…,"missing":["uniq"]}
//
//   # The usecases that partition passed. Anchor the pattern on "hits",
//   # because "answers" names every function
//   rg '"hits":\[[^\]]*"partition"' "$(asd14-m logs)/find.jsonl" |
//     jq -r .usecase
//   # => split an array by a predicate
//
//   # The runs of every command in order, eg. a find, then the fn it names
//   jq -sc 'sort_by(.time)[] | { command, params, exitCode }' \
//     "$(asd14-m logs)"/*.jsonl
//   # => {"command":"find","params":["combine two lists"],"exitCode":1}
//   # => {"command":"fn","params":["unite"],"exitCode":0}
//
// EXIT CODES
//   0   Printed the folder
//   2   Invalid usage
//
// SEE ALSO
//   asd14-m find

import { parseArgs } from "node:util"

import { toFailure, toHelp } from "../utils/command.js"

/** @import { CommandResult } from "../utils/command.js" */

/**
 * Run `asd14-m logs` on its command-line params.
 *
 * @param {string[]} params The params after `logs`, eg. `["--help"]`
 * @param {object} options
 * @param {string} options.logDir The folder of the logs of `asd14-m`
 * @returns {CommandResult}
 */
const runLogs = (params, { logDir }) => {
  let parsed
  try {
    parsed = parseArgs({
      args: params,
      options: { help: { type: "boolean", short: "h" } },
    })
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
    return toFailure("asd14-m logs", 2, error.message)
  }

  if (parsed.values.help) return toHelp(import.meta.filename)

  return { stdout: `${logDir}\n`, stderr: "", exitCode: 0 }
}

export { runLogs }
