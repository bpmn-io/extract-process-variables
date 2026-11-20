/**
 * Index of a list of process variables, keyed by scope and name.
 *
 * Allows to look up an existing variable in constant time, so that
 * extracting variables scales linearly with the number of variables.
 *
 * @typedef {Object} VariablesIndex
 * @property {Map<ModdleElement, Map<string, IndexEntry>>} entries
 * @property {number} size number of variables of the list indexed so far
 *
 * @typedef {Object} IndexEntry
 * @property {ProcessVariable} variable
 * @property {Array<ModdleElement>} [origin] origin array owned by the index
 * @property {Set<ModdleElement>} [originSet] elements in `origin`
 * @property {number} [originSize] number of elements of `origin` in `originSet`
 */

/**
 * @type {WeakMap<Array<ProcessVariable>, VariablesIndex>}
 */
const indexes = new WeakMap();

/**
 * Add a variable to the list. If a variable with the same name and scope
 * exists already, merge the origin of the new variable into it instead.
 *
 * Indexes the list on first use, and variables appended to it since.
 * Assumes variables are only ever appended to the list.
 *
 * @param {Array<ProcessVariable>} variablesList
 * @param {ProcessVariable} newVariable
 * @param {Object} [options]
 * @param {boolean} [options.uniqueOrigin=false] whether to skip origins
 *   that the existing variable already lists
 */
export function addVariableToList(variablesList, newVariable, options = {}) {
  const {
    uniqueOrigin = false
  } = options;

  const index = getIndex(variablesList);

  const entry = getEntry(index, newVariable);

  if (entry) {
    mergeOrigin(entry, newVariable.origin, uniqueOrigin);
  } else {
    variablesList.push(newVariable);

    addEntry(index, newVariable);

    index.size++;
  }
}


// helpers ////////////////////

/**
 * Get the index of a list of variables, up to date with
 * variables appended to the list since it was last used.
 *
 * @param {Array<ProcessVariable>} variablesList
 *
 * @return {VariablesIndex}
 */
function getIndex(variablesList) {
  let index = indexes.get(variablesList);

  if (!index) {
    index = { entries: new Map(), size: 0 };

    indexes.set(variablesList, index);
  }

  // index variables appended to the list directly
  for (; index.size < variablesList.length; index.size++) {
    const variable = variablesList[ index.size ];

    // first match wins, as with a linear search
    if (!getEntry(index, variable)) {
      addEntry(index, variable);
    }
  }

  return index;
}

/**
 * @param {VariablesIndex} index
 * @param {ProcessVariable} variable
 *
 * @return {IndexEntry|undefined}
 */
function getEntry(index, variable) {
  const scopeEntries = index.entries.get(variable.scope);

  return scopeEntries && scopeEntries.get(variable.name);
}

/**
 * @param {VariablesIndex} index
 * @param {ProcessVariable} variable
 */
function addEntry(index, variable) {
  let scopeEntries = index.entries.get(variable.scope);

  if (!scopeEntries) {
    scopeEntries = new Map();

    index.entries.set(variable.scope, scopeEntries);
  }

  scopeEntries.set(variable.name, { variable });
}

/**
 * Merge origins into the variable of an index entry.
 *
 * The variable's origin array is copied once, on first merge,
 * and appended to afterwards. Assumes elements are only ever
 * appended to it.
 *
 * @param {IndexEntry} entry
 * @param {Array<ModdleElement>} origin
 * @param {boolean} [unique=false]
 */
function mergeOrigin(entry, origin, unique = false) {
  const variable = entry.variable;

  if (variable.origin !== entry.origin) {
    entry.origin = variable.origin = [ ...(variable.origin || []) ];
    entry.originSet = new Set();
    entry.originSize = 0;
  }

  // index elements appended to the origin directly
  for (; entry.originSize < entry.origin.length; entry.originSize++) {
    entry.originSet.add(entry.origin[ entry.originSize ]);
  }

  // copy, as `origin` is the array appended to
  // if the same variable is added repeatedly
  for (const element of [ ...(origin || []) ]) {
    if (unique && entry.originSet.has(element)) {
      continue;
    }

    entry.origin.push(element);
    entry.originSet.add(element);
    entry.originSize++;
  }
}
