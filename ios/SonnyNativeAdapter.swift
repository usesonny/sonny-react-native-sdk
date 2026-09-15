import UIKit
import Combine
import Sonny

@MainActor @objc public final class SonnyNativeAdapter: NSObject {
    @objc public var onEvent: ((String) -> Void)?
    private var subscription: AnyCancellable?
    private var configured = false

    @objc(perform:argument:controller:resolve:reject:)
    public func perform(_ command: String, argument: String?, controller: UIViewController?,
                        resolve: @escaping (Any?) -> Void,
                        reject: @escaping (String, String, NSError?) -> Void) {
        do {
            guard configured || command == "configure" || command == "getUnreadCount" else { throw invalid() }
            switch command {
            case "configure":
                let options = try object(argument)
                guard let siteId = options["siteId"] as? String, let appKey = options["appKey"] as? String else { throw invalid() }
                if let origin = options["origin"] as? String { try Sonny.configure(siteId: siteId, appKey: appKey, origin: origin) }
                else { try Sonny.configure(siteId: siteId, appKey: appKey) }
                configured = true
                if subscription == nil {
                    subscription = Sonny.addListener { [weak self] event in
                        guard let json = try? JSONSerialization.data(withJSONObject: ["name": event.name, "data": event.data]),
                              let text = String(data: json, encoding: .utf8) else { return }
                        self?.onEvent?(text)
                    }
                }
            case "identifyJwt": try Sonny.identify(jwt: argument ?? "")
            case "identifyLegacy":
                let identity = try object(argument)
                guard let email = identity["email"] as? String else { throw invalid() }
                try Sonny.identify(email: email, name: identity["name"] as? String, attributes: identity["attributes"] as? [String: Any] ?? [:])
            case "setAttributes": try Sonny.setAttributes(object(argument))
            case "present":
                guard let controller else { throw invalid() }
                Sonny.present(from: controller)
            case "dismiss": Sonny.dismiss()
            case "reset": try Sonny.reset()
            case "registerPushToken":
                // APNs integrations supply the token as a hex string; the native SDK owns registration.
                let token = argument ?? ""
                guard !token.isEmpty, token.count.isMultiple(of: 2), token.allSatisfy({ $0.isASCII && $0.isHexDigit }) else { throw invalid() }
                var bytes = Data()
                var index = token.startIndex
                while index < token.endIndex {
                    let next = token.index(index, offsetBy: 2)
                    guard let byte = UInt8(token[index..<next], radix: 16) else { throw invalid() }
                    bytes.append(byte)
                    index = next
                }
                try Sonny.registerPushToken(bytes)
            case "handlePush":
                guard let controller else { throw invalid() }
                resolve(Sonny.handlePush(try object(argument), from: controller))
                return
            case "getUnreadCount": resolve(Sonny.unreadCount); return
            default: throw invalid()
            }
            resolve(nil)
        } catch {
            reject("sonny_failed", "Sonny could not complete the request. Check configuration and arguments.", nil)
        }
    }

    @objc public func invalidate() { subscription?.cancel(); subscription = nil; onEvent = nil }
    private func invalid() -> NSError { NSError(domain: "SonnyReactNative", code: 1) }
    private func object(_ value: String?) throws -> [String: Any] {
        guard let data = value?.data(using: .utf8),
              let object = try JSONSerialization.jsonObject(with: data) as? [String: Any] else { throw invalid() }
        return object
    }
}

/// React Native mounts this view after configure; UIKit containment keeps native pickers and keyboard behavior.
@MainActor @objc public final class SonnyEmbeddedView: UIView {
    private var chat: SonnyViewController?
    public override func didMoveToWindow() {
        super.didMoveToWindow()
        if window == nil {
            guard let chat else { return }
            chat.beginAppearanceTransition(false, animated: false)
            chat.willMove(toParent: nil)
            chat.view.removeFromSuperview()
            chat.removeFromParent()
            chat.endAppearanceTransition()
            self.chat = nil
        } else if chat == nil {
            var responder: UIResponder? = self
            while let current = responder, !(current is UIViewController) { responder = current.next }
            guard let parent = responder as? UIViewController else { return }
            let chat = SonnyViewController()
            self.chat = chat
            parent.addChild(chat)
            chat.beginAppearanceTransition(true, animated: false)
            chat.view.frame = bounds
            chat.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            addSubview(chat.view)
            chat.didMove(toParent: parent)
            chat.endAppearanceTransition()
        }
    }
}
