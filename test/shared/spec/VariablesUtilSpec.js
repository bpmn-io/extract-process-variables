import { expect } from 'chai';

import { findVariable } from '../../../src/shared/util/VariablesUtil.js';


describe('shared / util - variables', function() {

  const scope = { id: 'Scope' };
  const otherScope = { id: 'OtherScope' };


  it('should find variable by name and scope', function() {

    // given
    const variable = { name: 'foo', scope };

    const variables = [
      { name: 'foo', scope: otherScope },
      { name: 'bar', scope },
      variable
    ];

    // then
    expect(findVariable(variables, 'foo', scope)).to.equal(variable);
    expect(findVariable(variables, 'baz', scope)).not.to.exist;
  });


  it('should find first matching variable', function() {

    // given
    const variable = { name: 'foo', scope };

    const variables = [ variable, { name: 'foo', scope } ];

    // then
    expect(findVariable(variables, 'foo', scope)).to.equal(variable);
  });


  it('should find variable added to list meanwhile', function() {

    // given
    const variables = [];

    findVariable(variables, 'foo', scope);

    // when
    const variable = { name: 'foo', scope };

    variables.push(variable);

    // then
    expect(findVariable(variables, 'foo', scope)).to.equal(variable);
  });

});
