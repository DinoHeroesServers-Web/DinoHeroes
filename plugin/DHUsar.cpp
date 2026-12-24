// DHUsar: boton "Usar" de la web de cajas de DinoHeroes.
// RCON "dh.usar <eos> <caja_x>": escribe /kit caja_x por el jugador. ArkShop hace sus comprobaciones y descuenta el premio.
#include <API/ARK/Ark.h>

static void Usar(RCONClientConnection* con, RCONPacket* packet, UWorld*)
{
    FString reply(L"DHUSAR NO");
    TArray<FString> p;
    packet->Body.ParseIntoArray(p, L" ", true);
    if (p.Num() == 3 && p[2].StartsWith(L"caja_"))
    {
        AShooterPlayerController* pc = AsaApi::GetApiUtils().FindPlayerFromEOSID(p[1]);
        if (pc)
        {
            reply = FString(L"DHUSAR OK");   // esta en este mapa; si esta muerto no se hace nada y la web avisa
            if (!AsaApi::IApiUtils::IsPlayerDead(pc))
            {
                FString chat(L"/kit ");
                chat += p[2];
                pc->LastChatMessageTimeField() = 0;   // si acaba de escribir, la API ignoraria el comando
                pc->ServerSendChatMessage_Implementation(&chat, EChatSendMode::GlobalChat, 0);
            }
        }
    }
    con->SendMessageW(packet->Id, 0, &reply);
}

extern "C" __declspec(dllexport) void Plugin_Init()
{
    Log::Get().Init("DHUsar");
    AsaApi::GetCommands().AddRconCommand("dh.usar", &Usar);
}

extern "C" __declspec(dllexport) void Plugin_Unload()
{
    AsaApi::GetCommands().RemoveRconCommand("dh.usar");
}
