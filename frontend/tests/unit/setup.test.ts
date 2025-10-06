/**
 * Phase 1基盤機能のUnitTest
 * AGENTS.mdルール遵守: UnitTestによる単体テスト
 */

import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';

// Next.js App Routerの基本テスト
describe('Phase 1: プロジェクト基盤', () => {
  test('テスト環境が正常に設定されている', () => {
    expect(true).toBe(true);
  });

  test('Jest設定が正常に動作する', () => {
    const testObject = { name: 'test', value: 123 };
    expect(testObject).toEqual({ name: 'test', value: 123 });
  });

  test('React Testing Libraryが正常に動作する', () => {
    const TestComponent = () => {
      return React.createElement('div', { 'data-testid': 'test' }, 'Test Component');
    };
    render(React.createElement(TestComponent));
    
    const element = screen.getByTestId('test');
    expect(element).toBeInTheDocument();
    expect(element).toHaveTextContent('Test Component');
  });
});

// 環境変数テスト
describe('環境設定', () => {
  test('Next.js環境変数が設定されている', () => {
    // NODE_ENVの確認
    expect(process.env.NODE_ENV).toBeDefined();
  });

  test('API URL設定の確認', () => {
    // 開発環境でのAPI URL確認
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';
    expect(apiUrl).toMatch(/^https?:\/\//);
  });
});
