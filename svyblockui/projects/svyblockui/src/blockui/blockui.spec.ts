import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { NgBlockUI } from '@servoy/ng-block-ui';

import { SvyBlockUI } from './blockui';

// The @BlockUI() decorator wires blockUI to the shared ng-block-ui instance.
// The tests swap it for a spy object so only this component's own logic is checked.
function fakeBlockUI(): NgBlockUI {
    return {
        name: 'test',
        isActive: false,
        start: vi.fn(),
        update: vi.fn(),
        stop: vi.fn(),
        reset: vi.fn(),
        resetGlobal: vi.fn(),
        unsubscribe: vi.fn()
    } as unknown as NgBlockUI;
}

describe('SvyBlockUI', () => {
    let component: SvyBlockUI;
    let fixture: ComponentFixture<SvyBlockUI>;
    let blockUI: NgBlockUI;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SvyBlockUI],
            schemas: [NO_ERRORS_SCHEMA]
        }).overrideComponent(SvyBlockUI, {
            set: { template: '' }
        }).compileComponents();

        fixture = TestBed.createComponent(SvyBlockUI);
        component = fixture.componentInstance;
        blockUI = fakeBlockUI();
        Object.defineProperty(component, 'blockUI', { value: blockUI, writable: true });
    });

    it('should create with text as default showAs', () => {
        expect(component).toBeTruthy();
        expect(component.showAs()).toBe('text');
        expect(component.message()).toBe('');
    });

    it('show starts the blocker and stores the message', () => {
        component.show('Loading...');
        expect(blockUI.start).toHaveBeenCalledWith('Loading...');
        expect(component.message()).toBe('Loading...');
    });

    it('setMessage updates the blocker and the message', () => {
        component.setMessage('Almost done');
        expect(blockUI.update).toHaveBeenCalledWith('Almost done');
        expect(component.message()).toBe('Almost done');
    });

    it('stop stops the blocker', () => {
        component.stop();
        expect(blockUI.stop).toHaveBeenCalled();
    });

    it('setShowAs accepts text, html and trusted_html', () => {
        component.setShowAs('html');
        expect(component.showAs()).toBe('html');
        component.setShowAs('trusted_html');
        expect(component.showAs()).toBe('trusted_html');
        component.setShowAs('text');
        expect(component.showAs()).toBe('text');
    });

    it('setShowAs falls back to text for unknown values', () => {
        component.setShowAs('html');
        component.setShowAs('markdown');
        expect(component.showAs()).toBe('text');
    });

    it('setShowAs does not reset the signal when the value is unchanged', () => {
        component.setShowAs('html');
        const set = vi.spyOn(component.showAs, 'set');
        component.setShowAs('html');
        expect(set).not.toHaveBeenCalled();
    });

    it('trustAsHtml is only true for trusted_html', () => {
        expect(component.trustAsHtml()).toBe(false);
        component.setShowAs('html');
        expect(component.trustAsHtml()).toBe(false);
        component.setShowAs('trusted_html');
        expect(component.trustAsHtml()).toBe(true);
    });
});

describe('SvyBlockUI template', () => {
    let fixture: ComponentFixture<SvyBlockUI>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SvyBlockUI]
        }).compileComponents();
        fixture = TestBed.createComponent(SvyBlockUI);
    });

    it('renders the block-ui host with the default template', () => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('block-ui')).not.toBeNull();
    });

    it('renders with the three bounce spinner selected', () => {
        fixture.componentInstance.spinner = 'three bounce';
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('block-ui')).not.toBeNull();
    });
});
