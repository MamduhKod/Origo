#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

// Keep the simulation and its data local to the app's single web view.
@interface GameDelegate : NSObject <NSApplicationDelegate>
@end

static NSWindow *gameWindow;
static WKWebView *gameView;

@implementation GameDelegate
- (void)applicationDidFinishLaunching:(NSNotification *)note {
    NSRect rect = NSMakeRect(0, 0, 1320, 880);
    gameWindow = [[NSWindow alloc] initWithContentRect:rect
        styleMask:(NSWindowStyleMaskTitled | NSWindowStyleMaskClosable |
                   NSWindowStyleMaskMiniaturizable | NSWindowStyleMaskResizable)
        backing:NSBackingStoreBuffered defer:NO];
    [gameWindow setTitle:@"ORIGO — Mamduh Halawa"];
    [gameWindow setReleasedWhenClosed:NO];
    [gameWindow setContentMinSize:NSMakeSize(800, 540)];
    gameView = [[WKWebView alloc] initWithFrame:rect
        configuration:[[WKWebViewConfiguration alloc] init]];
    [gameView setAutoresizingMask:NSViewWidthSizable | NSViewHeightSizable];
    [gameWindow setContentView:gameView];
    NSURL *file = [[NSBundle mainBundle] URLForResource:@"ORIGO" withExtension:@"html"];
    [gameView loadFileURL:file allowingReadAccessToURL:file];
    [gameWindow center];
    [gameWindow makeKeyAndOrderFront:nil];
    [[NSApplication sharedApplication] activateIgnoringOtherApps:YES];
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app {
    return YES;
}
@end

int main(void) {
    @autoreleasepool {
        NSApplication *app = [NSApplication sharedApplication];
        [app setActivationPolicy:NSApplicationActivationPolicyRegular];
        GameDelegate *delegate = [GameDelegate new];
        [app setDelegate:delegate];
        NSMenu *bar = [NSMenu new];
        NSMenuItem *root = [NSMenuItem new];
        [bar addItem:root];
        NSMenu *menu = [[NSMenu alloc] initWithTitle:@"ORIGO"];
        [menu addItemWithTitle:@"Minimera" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
        [menu addItemWithTitle:@"Stäng fönstret" action:@selector(performClose:) keyEquivalent:@"w"];
        [menu addItemWithTitle:@"Avsluta ORIGO" action:@selector(terminate:) keyEquivalent:@"q"];
        [root setSubmenu:menu];
        [app setMainMenu:bar];
        [app run];
    }
    return 0;
}
