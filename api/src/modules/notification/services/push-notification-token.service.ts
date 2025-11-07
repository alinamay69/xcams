import { ForbiddenException, Inject, Injectable, OnModuleInit } from '@nestjs/common';
// import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, ObjectId } from 'mongoose';
import { UserDto } from 'src/modules/user/dtos';
import { EntityNotFoundException, QueueEvent, QueueEventService } from 'src/kernel';
import * as firebase from 'firebase-admin';
import { getApps } from "firebase-admin/app";
// import { PushNotificationToken, PushNotificationTokenDocument } from '../schemas';
import { SUBS_NOTIFICATION, SUBS_NOTIFICATION_TOPIC } from 'src/modules/auth/constants';
import { PushNotificationTokenPayload, PushNotificationTokenSearchPayload } from '../payloads';
import { PUSH_NOTIFICATION_TOPIC } from '../constants';
import { PUSH_NOTIFICATION_TOKEN_PROVIDER } from '../providers/notification.provider';

@Injectable()
export class PushNotificationTokenService implements OnModuleInit {
  constructor(
    @Inject(PUSH_NOTIFICATION_TOKEN_PROVIDER)
    private readonly pushNotificationTokenModel: Model<any>,
    private readonly queueEventService: QueueEventService
  ) {
   
  }

  onModuleInit() {
    this.queueEventService.subscribe(
      SUBS_NOTIFICATION,
      SUBS_NOTIFICATION_TOPIC,
      this.handleCreateSubsNotification.bind(this)
    );
  }

  public findById(id: string | ObjectId) {
    return this.pushNotificationTokenModel.findById(id);
  }

  public async create(payload: PushNotificationTokenPayload, currentUser: any) {
    // const app = firebase.initializeApp({
    //   credential: firebase.credential.cert({
    //     // type: 'service_account',
    //     // project_id: 'xmodel-ffe3b',
    //     // private_key_id: '9cbd6dfd4e733e8312a91da832db646546bf1f97',
    //     // private_key: '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCqV1C02KIpyx8w\ntSPxol5ox2yLcZK6ZHm9ShOw8P5uPt8EDNi2Bx5FHI+T/A7/nabab+d1TWwQLTnb\nNXmW+mtiKfXuOIfXlzxsAGveOIWV+6e6fIZ976gyt3sOh71muAWj87f/5lN7zWCN\nt00JQ9rsS0bwhvTm3/KcKIxxb+G8+E0gIXUxCqai8h7tSrwif9Moa84cj9/KpsOI\n7Cr++49jWDjexmS4uVV/E4njaHb4srDS32OHrlkTTltwJieHQWLNBq83QyTH3N2z\ndofAVrkjYDdo8iJZZBGhEJNK+pCUFOKugXymWXMC2sC6rpSQuqcgFJRUCs0C7k1t\n+OfBFUCZAgMBAAECggEAB6ni/yfp79BsKFBV/CaOcc9bElD7RXiEw5/kD+dfww0A\nEpoTW+kpEvnseb9y20w3+Abl1nCzxmyKeFLJFCJTF3kE0AFqFyh+Nuuz7q0DUZKf\nYrP8hwjzu8hmeGph+o+X7V7nLdOqeNzuFaIkDKEpZc0jNWoU9ZgovZ7TZr0eXlaI\nrREajMHPJxQ22g3Pxc5aaO/NUtBa2ET6ga3ZB3FWOyx+XNN7RX93EQStLibmW4dG\nZjAYDB41Y1wSwTkpwHtAOooG8frnF1ZoMF/AH2i3qnT9PL0/zue9ZJFZ6ubye9N+\nkuyqGmSHNnxdrmFCRXTCQ7eUaDRh3pUORa+TU0MHQQKBgQDb44JgRexwuhlM6sN7\ndOd0iAaUvch1tRBV07RVMa25nQb85FDc1cJjyZf6X+KkVobvh2RIUEZWw6r6vS30\nUIJNB04wgAuwYwU98EjHB6oScRAGueU3Y1QHd9Z6t8pHK3UrDb0xLutuhEQjO4q5\n8i6HCaop2otXi0sN1Qb//T8S0QKBgQDGUL2A2j42huvXPUs6ojXZaeUi6ozASiGg\nZjiZN5aI70dVTZs/TbzEQhKd5eMdOKshwmL+BnV3V/oEmMGA0mC7lKSdGngs9eGx\nflUrzgDoO73rKVfMmlRB4A6C/7rpLyX/vgF1s4s5f8wKcG26WHpZyLjOmebF02q9\nH6pRcZVzSQKBgQC3ItI4SqR08poV1MVA8om/JXeNtE7bshTL1smv1vNgzya9w46R\njrsbDxCz595EjwhNQM9F5w3eP5MMyDkY7WDItNfrTwntO1tnTdPfaEO+nkoBwBvn\nOKQIoEeS57Xh9pDcbdHvv6s33ZM+YN3Wpp0XvPXra+h33jyBZbYxyIMasQKBgAN3\nwfiQ2GmnrlQTNE+QKpTkrycPJurt4OynHPJA8JbwaDTrqH1Q5K4h4aV1MaV/Ki7q\n8UQz5LXzieGusiOIijx9eutsXRGcMxghd2fOsGFfOhD0ph5jzHlia56Kzj/pnSZ9\nshTW0OZuf6jnEmQhy/Hp+qFSO6DV85XfCeFmtRBRAoGBAMq5+ltYWJhoHugo6nrO\nu2KqjEsIz4LM9HgTOG+WAxmlzEoiCpT82VGXyHhEz5nZOFUpoWHam61/xyuDbxzb\nO2VZrGlqH44Kj2Mec/cs7iSOG9i0qQSFK7owiIhgcTzZPkm9bxavYjrq9KXpSojn\nnmWiyPZnUxSqXOxYMOaTeVfw\n-----END PRIVATE KEY-----\n',
    //     // client_email: 'firebase-adminsdk-tx5oh@xmodel-ffe3b.iam.gserviceaccount.com',
    //     // client_id: '103400328580978871288',
    //     // auth_uri: 'https://accounts.google.com/o/oauth2/auth',
    //     // token_uri: 'https://oauth2.googleapis.com/token',
    //     // auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
    //     // client_x509_cert_url: 'https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-tx5oh%40xmodel-ffe3b.iam.gserviceaccount.com',
    //     // universe_domain: 'googleapis.com'
    //     privateKey: '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCqV1C02KIpyx8w\ntSPxol5ox2yLcZK6ZHm9ShOw8P5uPt8EDNi2Bx5FHI+T/A7/nabab+d1TWwQLTnb\nNXmW+mtiKfXuOIfXlzxsAGveOIWV+6e6fIZ976gyt3sOh71muAWj87f/5lN7zWCN\nt00JQ9rsS0bwhvTm3/KcKIxxb+G8+E0gIXUxCqai8h7tSrwif9Moa84cj9/KpsOI\n7Cr++49jWDjexmS4uVV/E4njaHb4srDS32OHrlkTTltwJieHQWLNBq83QyTH3N2z\ndofAVrkjYDdo8iJZZBGhEJNK+pCUFOKugXymWXMC2sC6rpSQuqcgFJRUCs0C7k1t\n+OfBFUCZAgMBAAECggEAB6ni/yfp79BsKFBV/CaOcc9bElD7RXiEw5/kD+dfww0A\nEpoTW+kpEvnseb9y20w3+Abl1nCzxmyKeFLJFCJTF3kE0AFqFyh+Nuuz7q0DUZKf\nYrP8hwjzu8hmeGph+o+X7V7nLdOqeNzuFaIkDKEpZc0jNWoU9ZgovZ7TZr0eXlaI\nrREajMHPJxQ22g3Pxc5aaO/NUtBa2ET6ga3ZB3FWOyx+XNN7RX93EQStLibmW4dG\nZjAYDB41Y1wSwTkpwHtAOooG8frnF1ZoMF/AH2i3qnT9PL0/zue9ZJFZ6ubye9N+\nkuyqGmSHNnxdrmFCRXTCQ7eUaDRh3pUORa+TU0MHQQKBgQDb44JgRexwuhlM6sN7\ndOd0iAaUvch1tRBV07RVMa25nQb85FDc1cJjyZf6X+KkVobvh2RIUEZWw6r6vS30\nUIJNB04wgAuwYwU98EjHB6oScRAGueU3Y1QHd9Z6t8pHK3UrDb0xLutuhEQjO4q5\n8i6HCaop2otXi0sN1Qb//T8S0QKBgQDGUL2A2j42huvXPUs6ojXZaeUi6ozASiGg\nZjiZN5aI70dVTZs/TbzEQhKd5eMdOKshwmL+BnV3V/oEmMGA0mC7lKSdGngs9eGx\nflUrzgDoO73rKVfMmlRB4A6C/7rpLyX/vgF1s4s5f8wKcG26WHpZyLjOmebF02q9\nH6pRcZVzSQKBgQC3ItI4SqR08poV1MVA8om/JXeNtE7bshTL1smv1vNgzya9w46R\njrsbDxCz595EjwhNQM9F5w3eP5MMyDkY7WDItNfrTwntO1tnTdPfaEO+nkoBwBvn\nOKQIoEeS57Xh9pDcbdHvv6s33ZM+YN3Wpp0XvPXra+h33jyBZbYxyIMasQKBgAN3\nwfiQ2GmnrlQTNE+QKpTkrycPJurt4OynHPJA8JbwaDTrqH1Q5K4h4aV1MaV/Ki7q\n8UQz5LXzieGusiOIijx9eutsXRGcMxghd2fOsGFfOhD0ph5jzHlia56Kzj/pnSZ9\nshTW0OZuf6jnEmQhy/Hp+qFSO6DV85XfCeFmtRBRAoGBAMq5+ltYWJhoHugo6nrO\nu2KqjEsIz4LM9HgTOG+WAxmlzEoiCpT82VGXyHhEz5nZOFUpoWHam61/xyuDbxzb\nO2VZrGlqH44Kj2Mec/cs7iSOG9i0qQSFK7owiIhgcTzZPkm9bxavYjrq9KXpSojn\nnmWiyPZnUxSqXOxYMOaTeVfw\n-----END PRIVATE KEY-----\n',
    //     projectId: 'xmodel-ffe3b',
    //     clientEmail: 'firebase-adminsdk-tx5oh@xmodel-ffe3b.iam.gserviceaccount.com'
    //   })
    // });

    const alreadyCreatedAps = getApps();
    const app = !alreadyCreatedAps.length ? firebase.initializeApp({
        credential: firebase.credential.cert({
          privateKey: '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCqV1C02KIpyx8w\ntSPxol5ox2yLcZK6ZHm9ShOw8P5uPt8EDNi2Bx5FHI+T/A7/nabab+d1TWwQLTnb\nNXmW+mtiKfXuOIfXlzxsAGveOIWV+6e6fIZ976gyt3sOh71muAWj87f/5lN7zWCN\nt00JQ9rsS0bwhvTm3/KcKIxxb+G8+E0gIXUxCqai8h7tSrwif9Moa84cj9/KpsOI\n7Cr++49jWDjexmS4uVV/E4njaHb4srDS32OHrlkTTltwJieHQWLNBq83QyTH3N2z\ndofAVrkjYDdo8iJZZBGhEJNK+pCUFOKugXymWXMC2sC6rpSQuqcgFJRUCs0C7k1t\n+OfBFUCZAgMBAAECggEAB6ni/yfp79BsKFBV/CaOcc9bElD7RXiEw5/kD+dfww0A\nEpoTW+kpEvnseb9y20w3+Abl1nCzxmyKeFLJFCJTF3kE0AFqFyh+Nuuz7q0DUZKf\nYrP8hwjzu8hmeGph+o+X7V7nLdOqeNzuFaIkDKEpZc0jNWoU9ZgovZ7TZr0eXlaI\nrREajMHPJxQ22g3Pxc5aaO/NUtBa2ET6ga3ZB3FWOyx+XNN7RX93EQStLibmW4dG\nZjAYDB41Y1wSwTkpwHtAOooG8frnF1ZoMF/AH2i3qnT9PL0/zue9ZJFZ6ubye9N+\nkuyqGmSHNnxdrmFCRXTCQ7eUaDRh3pUORa+TU0MHQQKBgQDb44JgRexwuhlM6sN7\ndOd0iAaUvch1tRBV07RVMa25nQb85FDc1cJjyZf6X+KkVobvh2RIUEZWw6r6vS30\nUIJNB04wgAuwYwU98EjHB6oScRAGueU3Y1QHd9Z6t8pHK3UrDb0xLutuhEQjO4q5\n8i6HCaop2otXi0sN1Qb//T8S0QKBgQDGUL2A2j42huvXPUs6ojXZaeUi6ozASiGg\nZjiZN5aI70dVTZs/TbzEQhKd5eMdOKshwmL+BnV3V/oEmMGA0mC7lKSdGngs9eGx\nflUrzgDoO73rKVfMmlRB4A6C/7rpLyX/vgF1s4s5f8wKcG26WHpZyLjOmebF02q9\nH6pRcZVzSQKBgQC3ItI4SqR08poV1MVA8om/JXeNtE7bshTL1smv1vNgzya9w46R\njrsbDxCz595EjwhNQM9F5w3eP5MMyDkY7WDItNfrTwntO1tnTdPfaEO+nkoBwBvn\nOKQIoEeS57Xh9pDcbdHvv6s33ZM+YN3Wpp0XvPXra+h33jyBZbYxyIMasQKBgAN3\nwfiQ2GmnrlQTNE+QKpTkrycPJurt4OynHPJA8JbwaDTrqH1Q5K4h4aV1MaV/Ki7q\n8UQz5LXzieGusiOIijx9eutsXRGcMxghd2fOsGFfOhD0ph5jzHlia56Kzj/pnSZ9\nshTW0OZuf6jnEmQhy/Hp+qFSO6DV85XfCeFmtRBRAoGBAMq5+ltYWJhoHugo6nrO\nu2KqjEsIz4LM9HgTOG+WAxmlzEoiCpT82VGXyHhEz5nZOFUpoWHam61/xyuDbxzb\nO2VZrGlqH44Kj2Mec/cs7iSOG9i0qQSFK7owiIhgcTzZPkm9bxavYjrq9KXpSojn\nnmWiyPZnUxSqXOxYMOaTeVfw\n-----END PRIVATE KEY-----\n',
          projectId: 'xmodel-ffe3b',
          clientEmail: 'firebase-adminsdk-tx5oh@xmodel-ffe3b.iam.gserviceaccount.com'
        })
      }) : alreadyCreatedAps[0];

    const userType = currentUser.isPerformer ? 'performer' : 'user';

    const messaging = firebase.messaging(app);
    await messaging.subscribeToTopic([payload.registrationToken], PUSH_NOTIFICATION_TOPIC);
    await messaging.subscribeToTopic([payload.registrationToken], userType );
    await this.pushNotificationTokenModel.updateOne({
      userId: currentUser._id,
      registrationToken: payload.registrationToken
    }, {
      $set: {
        userType,
        ...payload
      }
    }, {
      upsert: true
    });

    return true;
  }

  public async delete(id: string | ObjectId, currentUser: UserDto) {
    const token = await this.findById(id);
    if (!token) throw new EntityNotFoundException();
    if (!token.userId.equals(currentUser._id)) throw new ForbiddenException();
    await this.pushNotificationTokenModel.deleteOne({ _id: token._id });

    // const app = firebase.initializeApp({
    //   credential: firebase.credential.cert({
    //     privateKey: '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCqV1C02KIpyx8w\ntSPxol5ox2yLcZK6ZHm9ShOw8P5uPt8EDNi2Bx5FHI+T/A7/nabab+d1TWwQLTnb\nNXmW+mtiKfXuOIfXlzxsAGveOIWV+6e6fIZ976gyt3sOh71muAWj87f/5lN7zWCN\nt00JQ9rsS0bwhvTm3/KcKIxxb+G8+E0gIXUxCqai8h7tSrwif9Moa84cj9/KpsOI\n7Cr++49jWDjexmS4uVV/E4njaHb4srDS32OHrlkTTltwJieHQWLNBq83QyTH3N2z\ndofAVrkjYDdo8iJZZBGhEJNK+pCUFOKugXymWXMC2sC6rpSQuqcgFJRUCs0C7k1t\n+OfBFUCZAgMBAAECggEAB6ni/yfp79BsKFBV/CaOcc9bElD7RXiEw5/kD+dfww0A\nEpoTW+kpEvnseb9y20w3+Abl1nCzxmyKeFLJFCJTF3kE0AFqFyh+Nuuz7q0DUZKf\nYrP8hwjzu8hmeGph+o+X7V7nLdOqeNzuFaIkDKEpZc0jNWoU9ZgovZ7TZr0eXlaI\nrREajMHPJxQ22g3Pxc5aaO/NUtBa2ET6ga3ZB3FWOyx+XNN7RX93EQStLibmW4dG\nZjAYDB41Y1wSwTkpwHtAOooG8frnF1ZoMF/AH2i3qnT9PL0/zue9ZJFZ6ubye9N+\nkuyqGmSHNnxdrmFCRXTCQ7eUaDRh3pUORa+TU0MHQQKBgQDb44JgRexwuhlM6sN7\ndOd0iAaUvch1tRBV07RVMa25nQb85FDc1cJjyZf6X+KkVobvh2RIUEZWw6r6vS30\nUIJNB04wgAuwYwU98EjHB6oScRAGueU3Y1QHd9Z6t8pHK3UrDb0xLutuhEQjO4q5\n8i6HCaop2otXi0sN1Qb//T8S0QKBgQDGUL2A2j42huvXPUs6ojXZaeUi6ozASiGg\nZjiZN5aI70dVTZs/TbzEQhKd5eMdOKshwmL+BnV3V/oEmMGA0mC7lKSdGngs9eGx\nflUrzgDoO73rKVfMmlRB4A6C/7rpLyX/vgF1s4s5f8wKcG26WHpZyLjOmebF02q9\nH6pRcZVzSQKBgQC3ItI4SqR08poV1MVA8om/JXeNtE7bshTL1smv1vNgzya9w46R\njrsbDxCz595EjwhNQM9F5w3eP5MMyDkY7WDItNfrTwntO1tnTdPfaEO+nkoBwBvn\nOKQIoEeS57Xh9pDcbdHvv6s33ZM+YN3Wpp0XvPXra+h33jyBZbYxyIMasQKBgAN3\nwfiQ2GmnrlQTNE+QKpTkrycPJurt4OynHPJA8JbwaDTrqH1Q5K4h4aV1MaV/Ki7q\n8UQz5LXzieGusiOIijx9eutsXRGcMxghd2fOsGFfOhD0ph5jzHlia56Kzj/pnSZ9\nshTW0OZuf6jnEmQhy/Hp+qFSO6DV85XfCeFmtRBRAoGBAMq5+ltYWJhoHugo6nrO\nu2KqjEsIz4LM9HgTOG+WAxmlzEoiCpT82VGXyHhEz5nZOFUpoWHam61/xyuDbxzb\nO2VZrGlqH44Kj2Mec/cs7iSOG9i0qQSFK7owiIhgcTzZPkm9bxavYjrq9KXpSojn\nnmWiyPZnUxSqXOxYMOaTeVfw\n-----END PRIVATE KEY-----\n',
    //     projectId: 'xmodel-ffe3b',
    //     clientEmail: 'firebase-adminsdk-tx5oh@xmodel-ffe3b.iam.gserviceaccount.com'
    //   })
    // });

    const alreadyCreatedAps = getApps();
    const app = !alreadyCreatedAps.length ? firebase.initializeApp({
        credential: firebase.credential.cert({
          privateKey: '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCqV1C02KIpyx8w\ntSPxol5ox2yLcZK6ZHm9ShOw8P5uPt8EDNi2Bx5FHI+T/A7/nabab+d1TWwQLTnb\nNXmW+mtiKfXuOIfXlzxsAGveOIWV+6e6fIZ976gyt3sOh71muAWj87f/5lN7zWCN\nt00JQ9rsS0bwhvTm3/KcKIxxb+G8+E0gIXUxCqai8h7tSrwif9Moa84cj9/KpsOI\n7Cr++49jWDjexmS4uVV/E4njaHb4srDS32OHrlkTTltwJieHQWLNBq83QyTH3N2z\ndofAVrkjYDdo8iJZZBGhEJNK+pCUFOKugXymWXMC2sC6rpSQuqcgFJRUCs0C7k1t\n+OfBFUCZAgMBAAECggEAB6ni/yfp79BsKFBV/CaOcc9bElD7RXiEw5/kD+dfww0A\nEpoTW+kpEvnseb9y20w3+Abl1nCzxmyKeFLJFCJTF3kE0AFqFyh+Nuuz7q0DUZKf\nYrP8hwjzu8hmeGph+o+X7V7nLdOqeNzuFaIkDKEpZc0jNWoU9ZgovZ7TZr0eXlaI\nrREajMHPJxQ22g3Pxc5aaO/NUtBa2ET6ga3ZB3FWOyx+XNN7RX93EQStLibmW4dG\nZjAYDB41Y1wSwTkpwHtAOooG8frnF1ZoMF/AH2i3qnT9PL0/zue9ZJFZ6ubye9N+\nkuyqGmSHNnxdrmFCRXTCQ7eUaDRh3pUORa+TU0MHQQKBgQDb44JgRexwuhlM6sN7\ndOd0iAaUvch1tRBV07RVMa25nQb85FDc1cJjyZf6X+KkVobvh2RIUEZWw6r6vS30\nUIJNB04wgAuwYwU98EjHB6oScRAGueU3Y1QHd9Z6t8pHK3UrDb0xLutuhEQjO4q5\n8i6HCaop2otXi0sN1Qb//T8S0QKBgQDGUL2A2j42huvXPUs6ojXZaeUi6ozASiGg\nZjiZN5aI70dVTZs/TbzEQhKd5eMdOKshwmL+BnV3V/oEmMGA0mC7lKSdGngs9eGx\nflUrzgDoO73rKVfMmlRB4A6C/7rpLyX/vgF1s4s5f8wKcG26WHpZyLjOmebF02q9\nH6pRcZVzSQKBgQC3ItI4SqR08poV1MVA8om/JXeNtE7bshTL1smv1vNgzya9w46R\njrsbDxCz595EjwhNQM9F5w3eP5MMyDkY7WDItNfrTwntO1tnTdPfaEO+nkoBwBvn\nOKQIoEeS57Xh9pDcbdHvv6s33ZM+YN3Wpp0XvPXra+h33jyBZbYxyIMasQKBgAN3\nwfiQ2GmnrlQTNE+QKpTkrycPJurt4OynHPJA8JbwaDTrqH1Q5K4h4aV1MaV/Ki7q\n8UQz5LXzieGusiOIijx9eutsXRGcMxghd2fOsGFfOhD0ph5jzHlia56Kzj/pnSZ9\nshTW0OZuf6jnEmQhy/Hp+qFSO6DV85XfCeFmtRBRAoGBAMq5+ltYWJhoHugo6nrO\nu2KqjEsIz4LM9HgTOG+WAxmlzEoiCpT82VGXyHhEz5nZOFUpoWHam61/xyuDbxzb\nO2VZrGlqH44Kj2Mec/cs7iSOG9i0qQSFK7owiIhgcTzZPkm9bxavYjrq9KXpSojn\nnmWiyPZnUxSqXOxYMOaTeVfw\n-----END PRIVATE KEY-----\n',
          projectId: 'xmodel-ffe3b',
          clientEmail: 'firebase-adminsdk-tx5oh@xmodel-ffe3b.iam.gserviceaccount.com'
        })
      }) : alreadyCreatedAps[0];

    const messaging = firebase.messaging(app);
    await messaging.unsubscribeFromTopic([token.registrationToken], PUSH_NOTIFICATION_TOPIC);
    if (token.userType) await messaging.unsubscribeFromTopic([token.registrationToken], token.userType);

    return true;
  }

  public async search(req: PushNotificationTokenSearchPayload, currentUser: UserDto) {
    const query: FilterQuery<any> = {
      userId: currentUser._id
    };

    const [data, total] = await Promise.all([
      this.pushNotificationTokenModel.find(query).limit(+req.limit).skip(+req.offset).lean()
        .exec(),
      this.pushNotificationTokenModel.countDocuments(query)
    ]);
    return {
      data,
      total
    };
  }

  public async handleCreateSubsNotification(event:QueueEvent){
   try {
    const {performer, registrationToken, userAgent} = event.data;
    const payload = new PushNotificationTokenPayload(userAgent,registrationToken);
    await this.create(payload,performer);
   } catch (error) {
    console.log(error);
   }

  }
}
