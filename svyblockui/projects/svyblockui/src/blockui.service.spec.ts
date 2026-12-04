import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DOCUMENT } from '@angular/common';

import { SvyBlockUIService } from './blockui.service';
import { SvyBlockUI } from './blockui/blockui';
import { SvyBlockUIModule } from './svyblockui.module';

// SvyBlockUIService creates the SvyBlockUI component on demand, attaches it to the
// application and appends its host element to document.body. The component methods
// that talk to ng-block-ui are spied on, so the tests only check the service logic.
describe('SvyBlockUIService', () => {
    let service: SvyBlockUIService;
    let doc: Document;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [SvyBlockUIService]
        });
        service = TestBed.inject(SvyBlockUIService);
        doc = TestBed.inject(DOCUMENT);

        vi.spyOn(SvyBlockUI.prototype, 'show').mockImplementation(() => undefined);
        vi.spyOn(SvyBlockUI.prototype, 'setMessage').mockImplementation(() => undefined);
        vi.spyOn(SvyBlockUI.prototype, 'stop').mockImplementation(() => undefined);
    });

    afterEach(() => {
        service.stopBlocker();
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('keeps the configured properties', () => {
        service.delay = 100;
        service.spinner = 'three bounce';
        service.spinnerBgColor = '#fff';
        service.messageStyleClass = 'msg';
        service.overlayColor = '#000';
        service.overlayOpacity = 0.5;

        expect(service.delay).toBe(100);
        expect(service.spinner).toBe('three bounce');
        expect(service.spinnerBgColor).toBe('#fff');
        expect(service.messageStyleClass).toBe('msg');
        expect(service.overlayColor).toBe('#000');
        expect(service.overlayOpacity).toBe(0.5);
    });

    it('show creates the blocker once, configures it and appends it to the body', () => {
        service.delay = 100;
        service.spinner = 'three bounce';
        service.messageStyleClass = 'msg';
        service.overlayColor = '#000';
        service.overlayOpacity = 0.5;
        service.spinnerBgColor = '#fff';
        service.setShowAs('html');

        service.show('Loading');

        const ref = service.blockUIComponent!;
        expect(ref).not.toBeNull();
        const instance = ref.instance;
        expect(instance.delay).toBe(100);
        expect(instance.spinner).toBe('three bounce');
        expect(instance.messageStyleClass).toBe('msg');
        expect(instance.overlayColor).toBe('#000');
        expect(instance.overlayOpacity).toBe(0.5);
        expect(instance.spinnerBgColor).toBe('#fff');
        expect(instance.showAs()).toBe('html');
        expect(instance.show).toHaveBeenCalledWith('Loading');
        expect(doc.body.contains(ref.location.nativeElement)).toBe(true);

        service.show('Again');
        expect(service.blockUIComponent).toBe(ref);
        expect(instance.show).toHaveBeenLastCalledWith('Again');
    });

    it('show uses a positive timeout as the start delay', () => {
        service.delay = 100;
        service.show('Loading', 500);
        expect(service.blockUIComponent!.instance.delay).toBe(500);
    });

    it('show keeps the configured delay for a zero or missing timeout', () => {
        service.show('Loading', 0);
        expect(service.blockUIComponent!.instance.delay).toBe(0);
    });

    it('setMessage forwards to the blocker only when it is shown', () => {
        service.setMessage('ignored');
        expect(SvyBlockUI.prototype.setMessage).not.toHaveBeenCalled();

        service.show('Loading');
        service.setMessage('Updated');
        expect(service.blockUIComponent!.instance.setMessage).toHaveBeenCalledWith('Updated');
    });

    it('setShowAs updates a shown blocker', () => {
        service.show('Loading');
        service.setShowAs('trusted_html');
        expect(service.blockUIComponent!.instance.showAs()).toBe('trusted_html');
    });

    it('stop without timeout stops and destroys the blocker', () => {
        service.show('Loading');
        const ref = service.blockUIComponent!;
        const el = ref.location.nativeElement;

        service.stop();
        expect(ref.instance.stop).toHaveBeenCalled();
        expect(service.blockUIComponent).toBeNull();
        expect(doc.body.contains(el)).toBe(false);
    });

    it('stop with a timeout stops the blocker later', () => {
        vi.useFakeTimers();
        service.show('Loading');
        service.stop(300);
        expect(service.blockUIComponent).not.toBeNull();
        vi.advanceTimersByTime(300);
        expect(service.blockUIComponent).toBeNull();
    });

    it('stopBlocker is safe without a blocker', () => {
        expect(() => service.stopBlocker()).not.toThrow();
    });
});

describe('SvyBlockUIModule', () => {
    it('provides the SvyBlockUIService', () => {
        TestBed.configureTestingModule({ imports: [SvyBlockUIModule] });
        expect(TestBed.inject(SvyBlockUIService)).toBeInstanceOf(SvyBlockUIService);
    });
});
