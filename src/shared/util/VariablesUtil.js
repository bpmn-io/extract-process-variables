const indexes = new WeakMap();

/**
 * Find the variable with the given name and scope in a list of variables.
 *
 * Indexes the list on first use, and variables appended to it since, so that
 * finding variables does not scan the whole list. Assumes variables are only
 * ever appended to the list.
 *
 * @param {Array<ProcessVariable>} variablesList
 * @param {string} name
 * @param {ModdleElement} scope
 *
 * @return {ProcessVariable|undefined}
 */
export function findVariable(variablesList, name, scope) {
  let index = indexes.get(variablesList);

  if (!index) {
    index = { variables: new Map(), size: 0 };

    indexes.set(variablesList, index);
  }

  for (; index.size < variablesList.length; index.size++) {
    const variable = variablesList[index.size];

    let scopedVariables = index.variables.get(variable.name);

    if (!scopedVariables) {
      scopedVariables = new Map();

      index.variables.set(variable.name, scopedVariables);
    }

    // first variable for name and scope wins
    if (!scopedVariables.has(variable.scope)) {
      scopedVariables.set(variable.scope, variable);
    }
  }

  const scopedVariables = index.variables.get(name);

  return scopedVariables && scopedVariables.get(scope);
}
