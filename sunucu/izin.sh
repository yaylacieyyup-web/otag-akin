#!/usr/bin/env bash
# Bir kez, Cloud Shell'de çalıştırılır: GitHub'daki "Sunucuyu yükle" işine bu projeye sunucu yükleme izni verir.
# Anahtar ya da şifre üretmez. İzin yalnızca bu deponun main dalındaki sunucu.yml dosyasına geçerlidir.
# Yeniden çalıştırmak güvenlidir. Geri almak için: bash sunucu/izin.sh kaldir
P=otag-81d4d; DEPO=yaylacieyyup-web/otag-akin; DEPO_NO=1518472234
H=github; S=otag-akin; AD=github-yukle; SA=$AD@$P.iam.gserviceaccount.com
dur() { echo; echo "OLMADI: $1"; exit 1; }
g() { gcloud --project "$P" --quiet "$@"; }
# yeni oluşan hesabın her yerde görünmesi biraz sürebilir
tekrar() { local i; for i in 1 2 3 4 5 6; do "$@" >/dev/null 2>/tmp/izin-hata && return 0; sleep 8; done; cat /tmp/izin-hata; return 1; }

if [ "$1" = kaldir ]; then
  g iam service-accounts delete "$SA" && echo "TAMAM: izin kaldırıldı"; exit
fi

NO=$(g projects describe "$P" --format='value(projectNumber)') && [ -n "$NO" ] || dur "projeye ulaşılamadı, doğru Google hesabında mısın?"
echo "1/4 Gerekli servisler açılıyor"
g services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com || dur "servisler"
echo "2/4 Yükleme hesabı hazırlanıyor"
g iam service-accounts describe "$SA" >/dev/null 2>&1 || g iam service-accounts create "$AD" --display-name="GitHub sunucu yükleme" || dur "yükleme hesabı"
for R in cloudfunctions.admin run.admin firebaserules.admin datastore.indexAdmin artifactregistry.reader firebase.viewer serviceusage.serviceUsageConsumer; do
  tekrar g projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role="roles/$R" --condition=None || dur "izin $R"
done
for K in "$NO-compute@developer.gserviceaccount.com" "$P@appspot.gserviceaccount.com"; do
  g iam service-accounts describe "$K" >/dev/null 2>&1 || continue
  tekrar g iam service-accounts add-iam-policy-binding "$K" --member="serviceAccount:$SA" --role=roles/iam.serviceAccountUser || dur "çalıştırma izni"
done
echo "3/4 GitHub tanıtılıyor"
g iam workload-identity-pools describe "$H" --location=global >/dev/null 2>&1 || g iam workload-identity-pools create "$H" --location=global --display-name="GitHub" || dur "havuz"
KOSUL="assertion.repository_id == '$DEPO_NO' && assertion.ref == 'refs/heads/main' && assertion.workflow_ref == '$DEPO/.github/workflows/sunucu.yml@refs/heads/main'"
ESLEME="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id"
IS=create-oidc; g iam workload-identity-pools providers describe "$S" --workload-identity-pool="$H" --location=global >/dev/null 2>&1 && IS=update-oidc
tekrar g iam workload-identity-pools providers $IS "$S" --workload-identity-pool="$H" --location=global \
  --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping="$ESLEME" --attribute-condition="$KOSUL" || dur "GitHub bağlantısı"
echo "4/4 Depoya izin veriliyor"
tekrar g iam service-accounts add-iam-policy-binding "$SA" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$NO/locations/global/workloadIdentityPools/$H/attribute.repository_id/$DEPO_NO" || dur "depo izni"
echo; echo "TAMAM: izin verildi"
echo "Şimdi Claude'a \"izin verdim\" yaz."
