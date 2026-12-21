import { appendFileSync, mkdirSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, resolve } from "node:path"

/**
 * Get the folder of the logs of `asd14-m`, one per command, as the XDG Base
 * Directory spec sets.
 *
 * @param {string | undefined} stateHome The value of `XDG_STATE_HOME`
 * @returns {string}
 *
 * @example
 * toLogDir("/home/ada/.state")
 * // => "/home/ada/.state/asd14-m"
 *
 * toLogDir("")
 * // => "/home/ada/.local/state/asd14-m", when $HOME is /home/ada
 */
const toLogDir = stateHome =>
  resolve(stateHome || resolve(homedir(), ".local", "state"), "asd14-m")

/**
 * Append an entry to a JSON Lines log, as one line. Creates the log and its
 * folder when missing.
 *
 * @param {object} entry The object to write as one line
 * @param {object} options
 * @param {string} options.file The JSON Lines file
 * @returns {void}
 */
const appendLog = (entry, { file }) => {
  mkdirSync(dirname(file), { recursive: true })
  appendFileSync(file, `${JSON.stringify(entry)}\n`)
}

export { appendLog, toLogDir }
