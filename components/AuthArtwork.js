import Image from "next/image";

export const authAppearance = {
  layout: {
    logoImageUrl: "/images/logo.png",
    logoLinkUrl: "/",
  },
  elements: {
    rootBox: "auth-form-root",
    cardBox: "auth-form-frame",
    card: "auth-form-card",
    headerTitle: "auth-form-title",
    footer: "auth-form-footer",
    footerItem: "auth-provider-credit",
    formButtonPrimary: "auth-form-primary",
    socialButtonsBlockButton: "auth-form-social",
    formFieldInput: "auth-form-input",
  },
};

export default function AuthArtwork({ src }) {
  return (
    <div className="auth-artwork" aria-hidden="true">
      <Image
        src={src}
        alt=""
        fill
        priority
        sizes="(max-width: 520px) 94vw, (max-width: 900px) 620px, 52vw"
      />
    </div>
  );
}
