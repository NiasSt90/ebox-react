import React from "react";
import {renderHook} from "@testing-library/react";
import {Provider} from "jotai";
import {AuthContext, AuthContextProps} from "react-oidc-context";
import {usePflege} from "./usePflege";

// userAtom fragt sonst asynchron connect ab (Suspense)
vi.mock("../context/atoms", async () => ({userAtom: (await import("jotai")).atom({uid: "3"})}));
vi.mock("../api/PflegeApi", () => ({
	pflegeApi: (token: string) => ({token}),
	PflegeFehler: class extends Error {
		constructor(public status: number, message: string) {
			super(message);
		}
	},
}));

const mitOidc = (oidc: Partial<AuthContextProps>) => ({children}: { children: React.ReactNode }) =>
		<Provider><AuthContext.Provider value={oidc as AuthContextProps}>{children}</AuthContext.Provider></Provider>;

beforeEach(() => {
	window.history.replaceState({}, "", "/pflege/meine?seite=2");
});

test("gültiges Token: Pflege-API ohne Umweg über Keycloak", async () => {
	const signinSilent = vi.fn();
	const {result} = renderHook(() => usePflege(),
			{wrapper: mitOidc({user: {access_token: "jwt", expired: false} as never, signinSilent})});
	await expect(result.current.api()).resolves.toEqual({token: "jwt"});
	expect(signinSilent).not.toHaveBeenCalled();
});

test("abgelaufenes Token wird still erneuert", async () => {
	const signinSilent = vi.fn().mockResolvedValue({access_token: "neu", expired: false});
	const {result} = renderHook(() => usePflege(),
			{wrapper: mitOidc({user: {access_token: "alt", expired: true} as never, signinSilent})});
	await expect(result.current.api()).resolves.toEqual({token: "neu"});
});

test("Keycloak-Sitzung abgelaufen: zur Anmeldung, zurück auf die aktuelle Seite", async () => {
	const signinRedirect = vi.fn().mockResolvedValue(undefined);
	const removeUser = vi.fn().mockResolvedValue(undefined);
	const {result} = renderHook(() => usePflege(), {
		wrapper: mitOidc({
			user: {access_token: "alt", expired: true} as never,
			signinSilent: vi.fn().mockRejectedValue(new Error("invalid_grant")), signinRedirect, removeUser,
		}),
	});
	await expect(result.current.api()).rejects.toThrow(/Keycloak-Sitzung/);
	expect(removeUser).toHaveBeenCalled();
	expect(signinRedirect).toHaveBeenCalledWith({state: "/pflege/meine?seite=2"});
});
