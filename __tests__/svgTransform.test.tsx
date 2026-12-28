import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Svg, SvgXml } from '../src';
import { extractTransformSvgView } from '../src/lib/extract/extractTransform';

const translated = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 20, 0, 1];

const rootTransform = (element: React.ReactElement) => {
  let tree: ReactTestRenderer | undefined;
  act(() => {
    tree = create(element);
  });
  return tree?.root.find((node) => String(node.type) === 'RNSVGSvgView').props
    .transform;
};

describe('transform string on the root Svg', () => {
  test.each([
    ['spaces', 'matrix(1 0 0 1 10 20)'],
    ['commas', 'matrix(1,0,0,1,10,20)'],
    ['commas and spaces', ' matrix( 1, 0, 0, 1, 10, 20 ) '],
  ])('accepts a 6-value matrix separated by %s', (_, transform) => {
    expect(extractTransformSvgView({ transform })).toEqual([
      { matrix: translated },
    ]);
  });

  test('keeps the order of the matrix values', () => {
    expect(
      extractTransformSvgView({ transform: 'matrix(.5 -1 2 3e-1 -4 5)' })
    ).toEqual([
      { matrix: [0.5, -1, 0, 0, 2, 0.3, 0, 0, 0, 0, 1, 0, -4, 5, 0, 1] },
    ]);
  });

  test('still accepts a 9-value matrix', () => {
    expect(
      extractTransformSvgView({ transform: 'matrix(1 0 0 0 1 0 10 20 1)' })
    ).toEqual([{ matrix: [1, 0, 0, 0, 1, 0, 10, 20, 1] }]);
  });

  test('renders Svg with a 6-value matrix', () => {
    expect(rootTransform(<Svg transform="matrix(1 0 0 1 10 20)" />)).toEqual([
      { matrix: translated },
    ]);
  });

  test('renders SvgXml with a 6-value matrix on the root element', () => {
    const xml =
      '<svg viewBox="0 0 24 24" transform="matrix(1 0 0 1 10 20)"><path d="M0 0h24v24z"/></svg>';
    expect(rootTransform(<SvgXml xml={xml} />)).toEqual([
      { matrix: translated },
    ]);
  });
});
